// Expo config plugin: let the iOS WebSocket trust the Samsung M5's self-signed
// certificate on wss://<tv>:8002 (the TV's remote-control channel).
//
// React Native's iOS WebSocket is SocketRocket, which validates the server
// certificate chain by default. In Release builds that rejects the TV with
// "Invalid server certificate". During `expo prebuild` (before `pod install`)
// this plugin patches RCTWebSocketModule.mm to construct SRWebSocket with
// allowsUntrustedSSLCertificates:YES. The change only affects native builds
// generated from this project, not Expo Go.
//
// The patch is idempotent and fails loudly if the RN source layout changes.
//
// Expo SDK 54+ links a PRECOMPILED React Native core by default, which never
// compiles RCTWebSocketModule.mm, so the patch alone is silently a no-op.
// The plugin therefore also sets ios.buildReactNativeFromSource=true so the
// patched file is compiled (slower first build, but the patch takes effect).

const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod, withPodfileProperties } = require('expo/config-plugins');

const TARGET = 'node_modules/react-native/React/CoreModules/RCTWebSocketModule.mm';
const FROM = '[[SRWebSocket alloc] initWithURLRequest:request protocols:protocols]';
const TO = '[[SRWebSocket alloc] initWithURLRequest:request protocols:protocols allowsUntrustedSSLCertificates:YES]';

module.exports = function withTrustedTvTls(config) {
  config = withPodfileProperties(config, (cfg) => {
    cfg.modResults['ios.buildReactNativeFromSource'] = 'true';
    return cfg;
  });

  return withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const file = path.join(cfg.modRequest.projectRoot, TARGET);
      const source = fs.readFileSync(file, 'utf8');
      if (source.includes(TO)) return cfg;
      if (!source.includes(FROM)) {
        throw new Error(
          `[withTrustedTvTls] Could not find SRWebSocket initializer in ${TARGET}. ` +
            'Update the plugin for the current React Native version.',
        );
      }
      fs.writeFileSync(file, source.replace(FROM, TO));
      return cfg;
    },
  ]);
};
