import { describe, it, expect } from '#ketting-test';

import { expand } from 'ketting';

describe('uri-template utility', () => {

  it('should be able to expand templated links from a Link object', () => {

    const link = {
      context: 'http://example.org/',
      href: '/foo/{bar}',
      rel: 'about',
      templated: true
    };

    expect(expand(link, { bar: 'zim' })).to.equal('http://example.org/foo/zim');

  });
  it('should be able to expand templated links from strings', () => {

    const link = {
      context: 'http://example.org/',
      href: '/foo/{bar}',
      rel: 'about',
      templated: true
    };

    expect(expand(link.context, link.href, { bar: 'zim' })).to.equal('http://example.org/foo/zim');

  });

  it('should not error when expanding non-templated links', () => {

    const link = {
      context: 'http://example.org/',
      href: '/foo/bar',
      rel: 'about',
    };

    expect(expand(link, { bar: 'zim' })).to.equal('http://example.org/foo/bar');

  });

  it('should percent-encode characters below 0x10 with two hex digits', () => {

    const link = {
      context: 'http://example.org/',
      href: '/foo{?q}',
      rel: 'search',
      templated: true
    };

    expect(expand(link, { q: 'a\tb' })).to.equal('http://example.org/foo?q=a%09b');

  });

  it('should expand list variables', () => {

    const link = {
      context: 'http://example.org/',
      href: '/foo{?sort*}',
      rel: 'search',
      templated: true
    };

    expect(expand(link, { sort: ['name', 'created'] })).to.equal('http://example.org/foo?sort=name&sort=created');

  });

});
