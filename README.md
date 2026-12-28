# Anantha Gita: store project

- app/ is the app itself. src/native.js adds the phone features.
- App ID: com.ananthagita.app. It cannot be changed after the first upload.

## Build without a Mac (free on GitHub)
1. Put this folder in a GitHub repository, branch main.
2. The "Build apps" workflow runs by itself. Under Actions, open the run and download AnanthaGita-android-test to install on an Android phone.

## Send to the App Store
Join the Apple Developer Program, create the app in App Store Connect with the App ID above, and make an App Store Connect API key with the Admin role. Add these repository secrets, then run the workflow again. The build goes to App Store Connect, where you test it in TestFlight and submit it.
APPLE_API_KEY_BASE64 (the .p8 file as base64), APPLE_API_KEY_ID, APPLE_API_ISSUER_ID, APPLE_TEAM_ID

## Send to Google Play
Make an upload key once and keep a safe copy:
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
Add these repository secrets and run the workflow again. Upload the .aab file from AnanthaGita-google-play in Play Console.
ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS (upload)

Never put keys or passwords in the repository itself.

