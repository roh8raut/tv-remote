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

const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

const TARGET = 'node_modules/react-native/React/CoreModules/RCTWebSocketModule.mm';
const FROM = '[[SRWebSocket alloc] initWithURLRequest:request protocols:protocols]';
const TO = '[[SRWebSocket alloc] initWithURLRequest:request protocols:protocols allowsUntrustedSSLCertificates:YES]';

module.exports = function withTrustedTvTls(config) {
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
