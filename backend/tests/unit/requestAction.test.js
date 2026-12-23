const RequestAction = require('../../src/services/requestActions/RequestAction');
const {
  FakeAppointmentRepository,
  sampleRequest,
} = require('../helpers/FakeAppointmentRepository');

/** The smallest possible subclass: it only writes the abstract step. */
class CloseAction extends RequestAction {
  buildChanges() {
    return { status: 'CANCELLED' };
  }
}

const receptionist = { userId: 1, role: 'RECEPTIONIST' };

describe('RequestAction (Template Method)', () => {
  test('execute() runs the steps in a fixed order', async () => {
    const order = [];
    class RecordingAction extends CloseAction {
      checkStatus(request) {
        order.push('checkStatus');
        super.checkStatus(request);
      }
      checkInput() {
        order.push('checkInput');
      }
      buildChanges() {
        order.push('buildChanges');
        return super.buildChanges();
      }
    }
    const appointmentRepository = new FakeAppointmentRepository([sampleRequest()]);

    const result = await new RecordingAction({ appointmentRepository }).execute(
      'AH-2026-00001',
      receptionist,
    );

    expect(order).toEqual(['checkStatus', 'checkInput', 'buildChanges']);
    expect(result.status).toBe('CANCELLED');
  });

  test('the abstract class cannot be created directly', () => {
    expect(() => new RequestAction({})).toThrow('abstract');
  });

  test('a subclass cannot replace the template method', () => {
    class BrokenAction extends RequestAction {
      async execute() {}
    }
    expect(() => new BrokenAction({})).toThrow('must not be overridden');
  });

  test('a subclass without buildChanges() fails with a clear message', async () => {
    class UnfinishedAction extends RequestAction {}
    const appointmentRepository = new FakeAppointmentRepository([sampleRequest()]);
    const action = new UnfinishedAction({ appointmentRepository });

    await expect(action.execute('AH-2026-00001', receptionist)).rejects.toThrow(
      'UnfinishedAction must implement buildChanges()',
    );
  });

  test('an unknown request number answers 404', async () => {
    const action = new CloseAction({ appointmentRepository: new FakeAppointmentRepository() });

    await expect(action.execute('AH-2026-99999', receptionist)).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
    });
  });

  test('a status changed by someone else between reading and saving answers 409', async () => {
    const appointmentRepository = new FakeAppointmentRepository([sampleRequest()]);
    appointmentRepository.updateIfStatus = async () => false;
    const action = new CloseAction({ appointmentRepository });

    await expect(action.execute('AH-2026-00001', receptionist)).rejects.toMatchObject({
      status: 409,
      code: 'INVALID_STATUS',
    });
  });
});
