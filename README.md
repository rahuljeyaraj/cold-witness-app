# Cold-witness reader (fork of WE Bluetooth LE Terminal)

This is a fork of Würth Elektronik's WE Bluetooth LE Terminal app, made
as the phone receiver for Cold-witness, a cold-chain logger on the Würth
Proteus-IV board (github.com/rahuljeyaraj/cold-witness). It is not an
official Würth Elektronik app. The app's source remains under Würth
Elektronik's licence terms (`license_terms_WEBluetoothLETerminalApp.pdf`),
which are not an open-source licence.

What the fork adds, on the `cold-witness` branch:

- A verdict screen. The logger's NFC tag holds a link to
  https://rahuljeyaraj.github.io/cold-witness-app/ with a signed statement
  after `#`. The page checks the signature on the phone and shows the
  verdict (`src/app/coldwitness/`).
- The checking code is the Cold-witness verifier, MIT licensed, taken in
  as the `cold-witness` git submodule; none of it is copied here.
- `.github/workflows/pages.yml` builds the web app and serves it on
  GitHub Pages.

The `release` branch follows Würth's original. Würth's own README follows.

---

# WE Bluetooth LE Terminal

This Project contains the cross plattform project for the WE Bluetooth LE Terminal Application using the Capacitor Framework.
Before using all requirements and dependencies must be resolved using the corresponding instructions below.

Please note: iOS development requires Xcode which is restricted by Apple to be used on compatible Soft- and Hardware only!

The released "WE Bluetooth LE Terminal" Apps can be downloaded from the App stores of Apple and Google.

The Web App is available here : https://wurthelektronik.github.io/WE-Bluetooth-LE-Terminal/

## Requirements

Before starting or using the Project make sure all requirements and dependencies are resolved.
We recommend using Visual Studio Code as IDE/Editor for the Capacitor Project.

- Visual Studio Code 	refer to https://code.visualstudio.com/
- Android 			requires Android Studio & Android SDK, refer to https://developer.android.com/studio
- iOS 				requires Xcode, refer to https://developer.apple.com/xcode/ as well as cocoapods, refer to https://cocoapods.org/
- Node.JS 			refer to https://nodejs.org/en/ for download and install instructions including dependencies
- NPM 				refer to https://docs.npmjs.com/downloading-and-installing-node-js-and-npm for download and install instructions including dependencies

In order to install the required packages/dependencies for the project itself go to the root diretory of the project and run

```
npm install
npm install -g @ionic/cli
```
which will install all dependencies listed in package.json and will also install the ionic cli.

For other ways to install Capacitor Framework by Ionic, refer to https://capacitorjs.com/. Please note that following alternative instructions may not install required dependencies.

| Framework | Version |
| :--------: | :-----: |
| Angular    | 20      |
| Ionic      | 8       |
| Capacitor  | 8       |

| Platform | IDE                        | Target SDK Version | Minimum SDK Version |
| :------: | :------------------------: | :----------------: | :-----------------: |
| Android  | >= Android Studio 2025.2.1 | 36                 | 24 (WebView 107)    |
| iOS      | >= Xcode 26.0              | N.A                | 15.0                |

### Generating Progressive Web App

Run the following
```
ionic build --prod
```
The built web app is in the directory ```./www```, in order to run the built web app a web server needs to host the contents of the ```./www``` directory.

The following command can be used to build the web app and host a develepment web server
```
ionic serve --prod
```

### Generating Native Projects for Smartphones

After that run the following for iOS / Xcode project generation
```
ionic cap build ios --prod
```

Or the following for Android Studio project generation
```
ionic cap build android --prod
```

This will build the project for the specified platform and open the native IDE (Android Studio or Xcode).

### Generating Executables

---
**NOTE**

It is recommened to use the web app, however this is useful when the tool is intended to be run on a device without internet connection.

The resulting executable depends on which OS were these commands ran on.

| OS | Build Output |
| :------- | :-------------- |
| Windows  | exe             |
| macOS    | dmg, pkg        |
| Linux    | AppImage, deb   |

**mac OS** Both of these builds will result in a `.app` folder which on some devices will be reported as corrupted. This is due to the quarantine attribute on the file. In order to be able to run the `.app` the following command must be run
```
attr -d com.apple.quarantine <path to .app>
```

---

Navigate to ```./electron``` directory and run the following to install the dependencies for electron
```
npm install
```

Navigate to the root directory and run
```
ionic build --configuration production,electron
```

Navigate back to ```./electron``` directory and run the following to build the portable executable
```
npm run electron:make
```
The executable will be in the ```./electron/dist``` directory
