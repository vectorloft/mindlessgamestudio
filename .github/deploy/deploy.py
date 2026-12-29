"""Uploads the website over encrypted FTP (FTPS). Run by .github/workflows/deploy.yml.

It reads each file back from the server and uploads only the ones that differ.
It never deletes anything, and changes nothing unless LIVE is "true".
The repository is public, so its logs are too: don't print server details here.
"""
import ftplib
import io
import os
import posixpath
import re
import ssl
import subprocess
import sys
import time

HOME_PAGE = [b"Mindless Game Studio", b"games/games.js"]  # what the home page on the server must contain
MAX_FOLDERS = 150  # how many to look through before giving up


class Stop(Exception):
    """A problem to explain to the person who pressed the button."""


class FTPS(ftplib.FTP_TLS):
    """Reuses the login's TLS session for file transfers, which some servers insist on."""

    def ntransfercmd(self, cmd, rest=None):
        conn, size = ftplib.FTP.ntransfercmd(self, cmd, rest)
        if self._prot_p:
            conn = self.context.wrap_socket(conn, server_hostname=self.host, session=self.sock.session)
        return conn, size


class Server:
    def __init__(self, host, user, password, port=21, certificate_name=""):
        self.login = host, port, user, password
        self.certificate_name = certificate_name
        self.ftp = None

    def connect(self):
        host, port, user, password = self.login
        ftp = FTPS(context=ssl.create_default_context(), timeout=60)
        ftp.connect(host, port)
        # Bluehost's FTP certificate is in its own name, not the website's, so check it against that
        ftp.host = self.certificate_name or host
        try:
            ftp.auth()
        except ftplib.error_perm:
            raise Stop("The server refused an encrypted connection, so the password was not sent.")
        try:
            ftp.login(user, password)
        except ftplib.error_perm:
            raise Stop("The server refused the login. Check FTP_USERNAME (usually the full name@domain) and FTP_PASSWORD.")
        ftp.prot_p()
        self.ftp = ftp

    def explain_certificate(self, error):
        """Says why the certificate was refused and which names it covers. Sends no login."""
        host, port = self.login[:2]
        try:
            hello = subprocess.run(["openssl", "s_client", "-starttls", "ftp", "-connect", f"{host}:{port}", "-servername", self.certificate_name or host],
                                   input=b"", capture_output=True, timeout=30).stdout
            text = subprocess.run(["openssl", "x509", "-noout", "-ext", "subjectAltName"],
                                  input=hello, capture_output=True, timeout=30).stdout.decode(errors="replace")
        except (OSError, subprocess.TimeoutExpired):
            text = ""
        names = re.findall(r"DNS:([\w.*-]+)", text)
        covers = f" The certificate covers: {', '.join(names[:20])}." if names else ""
        if error.verify_code in (62, 64):  # the name or IP address doesn't match
            return ("The server's security certificate isn't in the expected name, so the password was not sent."
                    f"{covers} Check that FTP_SERVER is right. If the host has changed, update FTP_CERTIFICATE_NAME in deploy.yml.")
        return f"The server's security certificate can't be trusted ({error.verify_message}), so the password was not sent.{covers}"

    def retry(self, action):
        """Runs action, reconnecting if the connection drops."""
        for attempt in range(3):
            try:
                if not self.ftp:
                    self.connect()
                return action(self.ftp)
            except ssl.SSLCertVerificationError as error:
                raise Stop(self.explain_certificate(error))
            except (OSError, EOFError, ftplib.error_temp, ftplib.error_proto) as error:
                self.ftp = None
                if attempt == 2:
                    raise Stop(f"The connection to the server failed ({type(error).__name__}). Check FTP_SERVER, then try again.")
                time.sleep(5 * (attempt + 1))

    def read(self, path):
        """The file's contents, or None if the server doesn't have it."""
        def action(ftp):
            data = io.BytesIO()
            try:
                ftp.retrbinary(f"RETR {path}", data.write)
            except ftplib.error_perm as error:
                if str(error).startswith("550"):
                    return None
                raise
            return data.getvalue()
        return self.retry(action)

    def list(self, folder):
        """How many files a folder holds, and the names of the folders in it. Skips hidden ones."""
        def action(ftp):
            try:
                items = [(name, facts.get("type")) for name, facts in ftp.mlsd(folder, ["type"])]
            except ftplib.error_perm:
                return 0, []
            visible = [item for item in items if not item[0].startswith(".")]
            return sum(kind == "file" for _, kind in visible), sorted(name for name, kind in visible if kind == "dir")
        return self.retry(action)

    def write(self, path, data):
        def action(ftp):
            folder = posixpath.dirname(path)
            parts = folder.split("/")
            for i in range(len(parts)):
                try:
                    ftp.mkd("/".join(parts[:i + 1]))
                except ftplib.error_perm:
                    pass  # already there
            ftp.storbinary(f"STOR {path}", io.BytesIO(data))
        self.retry(action)


def site_files():
    """Everything in the repository that belongs on the website, in upload order."""
    tracked = subprocess.run(["git", "ls-files", "-z"], check=True, capture_output=True, text=True).stdout
    files = []
    for path in filter(None, tracked.split("\0")):
        top = path.split("/")[0]
        if top == "source" or (top.startswith(".") and path != ".htaccess") or (top == path and path.endswith(".md")):
            continue
        files.append(path)

    # Pages go after the files they use, and the offline copies' update signal goes last
    def order(path):
        name = posixpath.basename(path)
        return (2 if name == "sw.js" else 1 if name.endswith(".html") or name == "games.js" else 0), path
    return sorted(files, key=order)


def find_site(server, folder):
    """The site's folder: FTP_FOLDER if it's set, otherwise the one whose home page is the studio's."""
    found, queue, looked, entries = [], [(folder or ".", 0)], 0, 0
    while queue and looked < MAX_FOLDERS:
        current, depth = queue.pop(0)
        looked += 1
        page = server.read(posixpath.join(current, "index.html"))
        if page and all(text in page for text in HOME_PAGE):
            found.append(current)
        elif not folder and depth < 3:
            files, folders = server.list(current)
            entries += files + len(folders)
            queue += [(posixpath.normpath(posixpath.join(current, name)), depth + 1) for name in folders]
    if len(found) == 1:
        return found[0]
    if found:
        raise Stop(f"The studio site is in more than one folder on the server: {', '.join(found)}. "
                   "Set the repository variable FTP_FOLDER to the right one.")
    if folder:
        raise Stop("Logged in, but the studio's home page isn't in FTP_FOLDER, so nothing was touched.")
    if not entries:
        raise Stop("Logged in, but this FTP account opens in an empty folder, so nothing was touched. "
                   "Its directory in Bluehost needs to be the site's folder, usually public_html.")
    raise Stop(f"Logged in and looked through {looked} folder(s), but none has the studio's home page, so nothing was touched. "
               "The FTP account's directory in Bluehost needs to be the site's folder, usually public_html.")


def report(lines):
    text = "\n".join(lines) + "\n"
    print(text)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as summary:
            summary.write(text)


def main():
    env = {name: os.environ.get(name, "").strip() for name in ("FTP_SERVER", "FTP_USERNAME", "FTP_FOLDER")}
    env["FTP_PASSWORD"] = os.environ.get("FTP_PASSWORD", "")
    missing = [name for name in ("FTP_SERVER", "FTP_USERNAME", "FTP_PASSWORD") if not env[name]]
    if missing:
        raise Stop(f"Add these repository secrets first: {', '.join(missing)}.")
    live = os.environ.get("LIVE") == "true"

    server = Server(env["FTP_SERVER"], env["FTP_USERNAME"], env["FTP_PASSWORD"], int(os.environ.get("FTP_PORT", "21")),
                    os.environ.get("FTP_CERTIFICATE_NAME", ""))
    folder = find_site(server, env["FTP_FOLDER"].rstrip("/"))

    new, changed, kept, same = [], [], [], 0
    files = site_files()
    picks = [pick.strip().strip("/") for pick in os.environ.get("ONLY", "").split(",") if pick.strip().strip("/")]
    only = ", ".join(picks)
    if picks:  # folders or files, such as games/crumbbums, index.html
        for pick in picks:
            if not any(path == pick or path.startswith(pick + "/") for path in files):
                raise Stop(f"There are no website files at {pick}, so nothing was touched.")
        files = [path for path in files if any(path == pick or path.startswith(pick + "/") for pick in picks)]
    for path in files:
        with open(path, "rb") as file:
            local = file.read()
        remote = server.read(posixpath.join(folder, path))
        if remote == local:
            same += 1
        elif path == ".htaccess" and remote is not None and set(remote.split()) - set(local.split()):
            kept.append(path)  # the host adds its own settings to this file
        else:
            (new if remote is None else changed).append(path)

    todo = [path for path in files if path in new or path in changed]
    if live:
        for path in todo:
            with open(path, "rb") as file:
                local = file.read()
            target = posixpath.join(folder, path)
            server.write(target, local)
            if server.read(target) != local:
                raise Stop(f"{path} didn't arrive intact. Run the deploy again.")
            print(f"Uploaded {path}", flush=True)

    if not todo:
        title = "The live site is already up to date"
    elif live:
        title = f"Deployed {len(todo)} file(s) to the live site"
    else:
        title = f"Practice run: {len(todo)} file(s) would be uploaded, nothing was changed"
    lines = [f"## {title}", ""]
    if only:
        lines += [f"Only looked at `{only}`.", ""]
    lines += [f"- New: `{path}`" for path in new] + [f"- Changed: `{path}`" for path in changed]
    lines += ["", f"{same} file(s) already match."]
    if kept:
        lines += ["", "`.htaccess` was left alone, because the server's copy has settings that aren't in the repository."]
    report(lines)


if __name__ == "__main__":
    try:
        main()
    except (Stop, ftplib.error_perm) as problem:
        # Raw server replies can hold account details, so only the reply code is shown
        message = str(problem) if isinstance(problem, Stop) else f"The server refused a request (code {str(problem)[:3]})."
        report(["## The deploy stopped", "", message])
        sys.exit(1)
