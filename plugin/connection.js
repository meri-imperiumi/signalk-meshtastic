// Connection state of the boat node, as published to Signal K
//
// Every start of the plugin walks the boat node through connecting,
// connected and configuring before it reaches configured, and the zones on
// communication.meshtastic.deviceStateNum flag all of those as a warning.
// Publishing them right after the server starts raises a "Not connected"
// alert for what is just the normal start-up of the connection. During the
// start-up grace period those intermediate states are held back; the
// configured state, and every state once the grace period is over, is
// published as before

// Meshtastic DeviceStatusEnum value of a connected and configured node
const DEVICE_CONFIGURED = 7;

const DEVICE_STATES = {
  1: 'restarting',
  2: 'disconnected',
  3: 'connecting',
  4: 'reconnecting',
  5: 'connected',
  6: 'configuring',
  7: 'configured',
};

function deviceStateName(deviceStatus) {
  return DEVICE_STATES[deviceStatus] || 'unknown status';
}

// Whether a device state should be published now. Before graceUntil (a
// timestamp in milliseconds) only the configured state is
function publishDeviceState(deviceStatus, now, graceUntil) {
  if (deviceStatus === DEVICE_CONFIGURED) {
    return true;
  }
  return !(Number.isFinite(graceUntil) && now < graceUntil);
}

module.exports = {
  DEVICE_CONFIGURED,
  deviceStateName,
  publishDeviceState,
};
