"""Build an offline APK using a JDK and official Android SDK tools (no Gradle)."""
import argparse
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import zipfile

PROJECT = Path(__file__).resolve().parents[2]
SOURCE = Path(__file__).resolve().parent


def run(*args):
    subprocess.run([str(a) for a in args], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sdk-root", required=True, type=Path)
    parser.add_argument("--work-dir", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--java-home", type=Path, default=os.environ.get("JAVA_HOME"))
    args = parser.parse_args()
    sdk, work, output = args.sdk_root.resolve(), args.work_dir.resolve(), args.output.resolve()
    tools = sdk / "build-tools" / "35.0.0"
    android_jar = sdk / "platforms" / "android-35" / "android.jar"
    java_home = args.java_home
    if not java_home:
        result = subprocess.run(["java", "-XshowSettings:properties", "-version"], capture_output=True, text=True, check=True)
        java_home = Path(re.search(r"java.home\s*=\s*(.+)", result.stderr).group(1).strip())
    java = java_home / "bin" / ("java.exe" if os.name == "nt" else "java")
    javac = java_home / "bin" / ("javac.exe" if os.name == "nt" else "javac")
    keytool = java_home / "bin" / ("keytool.exe" if os.name == "nt" else "keytool")
    exe = ".exe" if os.name == "nt" else ""
    for path in [android_jar, java, javac, tools / ("aapt2" + exe)]:
        if not path.exists(): raise FileNotFoundError(path)
    work.mkdir(parents=True, exist_ok=True)
    output.parent.mkdir(parents=True, exist_ok=True)
    assets, classes, dex = Path(tempfile.mkdtemp(prefix="assets-", dir=work)), work / "classes", work / "dex"
    for directory in [assets / "web", classes, dex]: directory.mkdir(parents=True, exist_ok=True)
    shutil.copytree(PROJECT / "static", assets / "web", dirs_exist_ok=True)
    # No remote fonts, CDN requests or Python server are needed in the app.
    css = assets / "web" / "style.css"
    css.write_text(re.sub(r"@import url\([^;]+;", "", css.read_text(encoding="utf-8"), count=1), encoding="utf-8")
    run(tools / ("aapt2" + exe), "compile", "--dir", SOURCE / "res", "-o", work / "resources.zip")
    run(tools / ("aapt2" + exe), "link", "-o", work / "unsigned.apk", "--manifest", SOURCE / "AndroidManifest.xml", "-I", android_jar, "-R", work / "resources.zip", "--auto-add-overlay")
    run(javac, "-encoding", "UTF-8", "--release", "8", "-classpath", android_jar, "-d", classes, *SOURCE.rglob("*.java"))
    run(java, "-cp", tools / "lib" / "d8.jar", "com.android.tools.r8.D8", "--min-api", "26", "--lib", android_jar, "--output", dex, *classes.rglob("*.class"))
    with zipfile.ZipFile(work / "unsigned.apk", "a", zipfile.ZIP_DEFLATED) as apk:
        apk.write(dex / "classes.dex", "classes.dex")
        # Posix paths in both ZIP headers: aapt2 -A on Windows can emit
        # backslashes in local headers, which some ZIP readers reject.
        for file in sorted(assets.rglob("*")):
            if file.is_file(): apk.write(file, "assets/" + file.relative_to(assets).as_posix())
    with zipfile.ZipFile(work / "unsigned.apk") as apk:
        if apk.testzip() is not None: raise RuntimeError("APK ZIP integrity check failed")
    run(tools / ("zipalign" + exe), "-f", "-p", "4", work / "unsigned.apk", work / "aligned.apk")
    # A local test key, never committed or included in the APK/source archive.
    keystore = work / "capybara-test.keystore"
    if not keystore.exists():
        run(keytool, "-genkeypair", "-keystore", keystore, "-storepass", "android", "-keypass", "android", "-alias", "capybara-test", "-keyalg", "RSA", "-keysize", "2048", "-validity", "3650", "-dname", "CN=Capybara FM Local Test")
    signer = tools / "lib" / "apksigner.jar"
    run(java, "-jar", signer, "sign", "--ks", keystore, "--ks-key-alias", "capybara-test", "--ks-pass", "pass:android", "--key-pass", "pass:android", "--out", output, work / "aligned.apk")
    run(java, "-jar", signer, "verify", "--verbose", output)
    with zipfile.ZipFile(output) as apk:
        if apk.testzip() is not None: raise RuntimeError("Signed APK ZIP integrity check failed")
        for file in sorted(assets.rglob("*")):
            if file.is_file():
                assert apk.read("assets/" + file.relative_to(assets).as_posix()) == file.read_bytes(), file
    run(tools / ("aapt2" + exe), "dump", "badging", output)
    print(f"APK: {output}")


if __name__ == "__main__":
    main()
