import { errorMessage } from '../src/utils/errors';

const apiError = (error) => ({ response: { data: { error } } });

test('a known code becomes an Arabic sentence', () => {
  expect(errorMessage(apiError({ code: 'PHONE_TAKEN' }))).toContain('مسجّل من قبل');
});

test('a locked account shows the number of minutes', () => {
  const error = apiError({ code: 'ACCOUNT_LOCKED', details: { retryAfterMinutes: 12 } });
  expect(errorMessage(error)).toContain('12');
});

test('no connection and unknown errors have their own messages', () => {
  expect(errorMessage(new Error('Network Error'))).toContain('الإنترنت');
  expect(errorMessage(apiError({ code: 'SOMETHING_NEW' }))).toContain('غير متوقع');
  expect(errorMessage({ response: { data: '<html>' } })).toContain('غير متوقع');
});
