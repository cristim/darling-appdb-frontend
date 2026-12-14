import { FormControl } from '@angular/forms';
import { httpUrlValidator, isHttpUrl } from './http-url';

describe('isHttpUrl', () => {
  it('accepts http(s) URLs with a host, ignoring surrounding whitespace', () => {
    for (const good of ['https://www.apple.com', 'http://x.example/a?b=1', ' https://transfert.free.fr/wHnlp8e ', 'HTTPS://Example.com']) {
      expect(isHttpUrl(good), good).toBe(true);
    }
  });

  it('rejects what the database PR check rejects', () => {
    for (const bad of [
      'www.apple.com', 'apple.com', 'ftp://x.example', 'javascript:alert(1)', 'https://', 'http://',
      'https:www.apple.com', 'http:/x.example', 'https:\\\\x.example', 'https://exa mple.com', ''
    ]) {
      expect(isHttpUrl(bad), bad).toBe(false);
    }
  });
});

describe('httpUrlValidator', () => {
  it('leaves empty values to the required validator', () => {
    expect(httpUrlValidator(new FormControl('  '))).toBeNull();
  });

  it('flags a URL without a scheme', () => {
    expect(httpUrlValidator(new FormControl('www.apple.com'))).toEqual({ badUrl: true });
    expect(httpUrlValidator(new FormControl('https://www.apple.com'))).toBeNull();
  });
});
