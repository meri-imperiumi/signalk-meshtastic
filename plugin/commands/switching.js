const { switchPaths, switchAliases, SWITCH_NAME } = require('../settings');

// Switch names may contain dots to address nested switches, like Cerbo GX
// relays ("turn gx.gxInternalRelay1 on"), and hyphens or underscores, which
// other plugins use in their channel keys ("turn anchor-light on")
const SWITCHING = new RegExp(`turn (${SWITCH_NAME.source.slice(1, -1)}) (on|off)`, 'i');

// Signal K path of the state of the switch with the given name: a configured
// alias first, then the first configured prefix the server has the switch
// under. A switch found nowhere is addressed under the first prefix, so the
// server's answer to the PUT decides as it did before prefixes existed
function switchStatePath(name, settings, app) {
  const alias = switchAliases(settings)
    .find((entry) => entry.name.toLowerCase() === name.toLowerCase());
  if (alias) {
    return alias.path;
  }
  const prefixes = switchPaths(settings);
  if (app.getSelfPath) {
    const found = prefixes.find((prefix) => {
      const state = app.getSelfPath(`${prefix}.${name}.state`);
      return state !== undefined && state !== null;
    });
    if (found) {
      return `${found}.${name}.state`;
    }
  }
  return `${prefixes[0]}.${name}.state`;
}

module.exports = {
  crewOnly: true,
  example: 'Turn <switch name> on',
  accept: (msg, settings) => {
    const switching = msg.data.match(SWITCHING);
    if (settings.communications
      && settings.communications.digital_switching
      && switching) {
      return true;
    }
    return false;
  },
  handle: (msg, settings, device, app) => {
    const switching = msg.data.match(SWITCHING);
    const light = switching[1];
    const value = switching[2] === 'on';
    const path = switchStatePath(light, settings, app);
    return new Promise((resolve, reject) => {
      app.putSelfPath(path, value, (res) => {
        if (res.state !== 'COMPLETED') {
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(res.message));
          return;
        }
        resolve();
      });
    })
      .then(() => device.sendText(`OK, ${light} is ${switching[2]}`, msg.from, true, msg.channel, msg.id));
  },
  switchStatePath,
};
