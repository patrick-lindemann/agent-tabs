import { describe, expect, it } from 'vitest';
import { parseOsc52 } from '../../media/clipboard';

const encode = (text: string) => Buffer.from(text, 'utf8').toString('base64');

describe('OSC 52 clipboard writes', () => {
  it.each([
    ['c', 'hello'],
    ['', 'no selection parameter'],
    ['pc', 'ümlaut and emoji 🙂'],
    ['c', 'line one\nline two']
  ])('decodes the text written to selection %j', (selection, text) =>
    expect(parseOsc52(`${selection};${encode(text)}`)).toBe(text)
  );

  it.each([
    ['a query', 'c;?'],
    ['an empty text', 'c;'],
    ['no separator', 'aGVsbG8='],
    ['data that is not base64', 'c;not base64!'],
    ['bytes that are not UTF-8', `c;${Buffer.from([0xff, 0xfe]).toString('base64')}`]
  ])('ignores %s', (_case, data) => expect(parseOsc52(data)).toBeUndefined());
});
