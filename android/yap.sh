#!/bin/bash
# Telefon uygulamasını derler: IMZA=<imza.p12> SIFRE=<parola> bash android/yap.sh <çıktı.apk>
# Gerekenler: apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java ve ANDROID_JAR (Maven Central: org.robolectric:android-all, Android 14).
# İmza dosyası depoya KONMAZ, kullanıcıda durur. Başka imzayla çıkan APK eskisinin üstüne kurulmaz (oyunu silip kurmak gerekir, kayıt gider).
# Oyun güncellemesi için APK yenilemeye gerek yok, yalnız kabuk (bu klasör) değişirse versionCode artırılıp yeniden derlenir.
set -e
cd "$(dirname "$0")"; : "${ANDROID_JAR:?}" "${IMZA:?}" "${SIFRE:?}"; export SIFRE
TEMEL=/usr/lib/android-sdk/platforms/android-23/android.jar # java.* sınıfları
C=$(realpath -m "${1:?çıktı dosyası}"); G=$(mktemp -d); trap 'rm -rf "$G"' EXIT; mkdir "$G/gen" "$G/sinif"
aapt package -f -m -J "$G/gen" -M AndroidManifest.xml -S res -I "$ANDROID_JAR" -F "$G/ham.apk"
javac -encoding UTF-8 -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$ANDROID_JAR:$TEMEL" -d "$G/sinif" "$G"/gen/oyun/tosla/arena/R.java src/oyun/tosla/arena/*.java
dalvik-exchange --dex --min-sdk-version=24 --output="$G/classes.dex" "$G/sinif"
(cd "$G" && aapt add ham.apk classes.dex >/dev/null)
zipalign -f 4 "$G/ham.apk" "$G/hiza.apk"
apksigner sign --ks "$IMZA" --ks-type PKCS12 --ks-pass env:SIFRE --min-sdk-version 24 --out "$C" "$G/hiza.apk"
rm -f "$C.idsig"; apksigner verify --min-sdk-version 24 "$C" && echo "tamam $(stat -c %s "$C") bayt"
