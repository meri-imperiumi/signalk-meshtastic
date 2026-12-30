const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  DEVICE_CONFIGURED,
  deviceStateName,
  publishDeviceState,
} = require('../plugin/connection');
const { startupGracePeriod } = require('../plugin/settings');

describe('device state names', () => {
  it('names the Meshtastic device states', () => {
    assert.equal(deviceStateName(2), 'disconnected');
    assert.equal(deviceStateName(3), 'connecting');
    assert.equal(deviceStateName(DEVICE_CONFIGURED), 'configured');
  });

  it('falls back for unknown states', () => {
    assert.equal(deviceStateName(0), 'unknown status');
    assert.equal(deviceStateName(undefined), 'unknown status');
  });
});

describe('start-up grace period', () => {
  const now = 100000;

  it('holds back intermediate states during the grace period', () => {
    [1, 2, 3, 4, 5, 6].forEach((state) => {
      assert.equal(publishDeviceState(state, now, now + 1), false);
    });
  });

  it('publishes the configured state during the grace period', () => {
    assert.equal(publishDeviceState(DEVICE_CONFIGURED, now, now + 30000), true);
  });

  it('publishes every state once the grace period is over', () => {
    [2, 3, 6, DEVICE_CONFIGURED].forEach((state) => {
      assert.equal(publishDeviceState(state, now, now), true);
      assert.equal(publishDeviceState(state, now, now - 1), true);
    });
  });

  it('publishes every state without a grace period', () => {
    assert.equal(publishDeviceState(3, now, undefined), true);
  });

  it('defaults to 30 seconds', () => {
    assert.equal(startupGracePeriod(undefined), 30);
    assert.equal(startupGracePeriod({}), 30);
    assert.equal(startupGracePeriod({ device: {} }), 30);
  });

  it('uses the configured period', () => {
    assert.equal(startupGracePeriod({ device: { startup_grace_period: 90 } }), 90);
  });

  it('treats zero as disabled', () => {
    assert.equal(startupGracePeriod({ device: { startup_grace_period: 0 } }), 0);
  });

  it('ignores invalid values', () => {
    assert.equal(startupGracePeriod({ device: { startup_grace_period: -5 } }), 30);
    assert.equal(startupGracePeriod({ device: { startup_grace_period: '10' } }), 30);
  });
});
