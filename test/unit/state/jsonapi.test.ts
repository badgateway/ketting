import { describe, it, expect } from '#ketting-test';

import { factory } from '#ketting-dist/state/jsonapi.js';
import { BaseState, Client, LinkNotFound } from 'ketting';

describe('JsonApi representor', () => {

  it('should parse objects without links' , async () => {

    const r = await callFactory({'foo': 'bar'});
    expect(r.data).to.eql({foo: 'bar'});
    expect(r.links.getAll().length).to.equal(0);

  });

  it('should parse simple string links' , async () => {

    const input = {
      links: {
        example: 'https://example.org',
      },
      data: {
        type: 'foo',
        id: 'bar',
      },
    };
    const r = await callFactory(input);
    expect(r.links.getAll()).to.eql([
      {
        context: '/foo.json',
        href: 'https://example.org',
        rel: 'example',
      }
    ]);

  });

  it('should parse arrays of string links' , async () => {

    const input = {
      links: {
        example: [
          'https://example.org',
          'https://example.com',
        ]
      },
      data: {
        type: 'foo',
        id: 'bar',
      },
    };
    const r = await callFactory(input);
    expect(r.links.getAll()).to.eql([
      {
        context: '/foo.json',
        href: 'https://example.org',
        rel: 'example',
      },
      {
        context: '/foo.json',
        href: 'https://example.com',
        rel: 'example',
      }
    ]);

  });

  it('should parse object links' , async() => {

    const input = {
      links: {
        example: {
          href: 'https://example.org'
        },
      },
      data: {
        type: 'foo',
        id: 'bar',
      },
    };
    const r = await callFactory(input);
    expect(r.links.getAll()).to.eql([
      {
        context: '/foo.json',
        href: 'https://example.org',
        rel: 'example',
      }
    ]);

  });

  it('should parse arrays of object links' , async() => {

    const input = {
      links: {
        example: [
          { href: 'https://example.org' },
          { href: 'https://example.com' },
        ]
      },
      data: {
        type: 'foo',
        id: 'bar',
      },
    };
    const r = await callFactory(input);
    expect(r.links.getAll()).to.eql([
      {
        context: '/foo.json',
        href: 'https://example.org',
        rel: 'example',
      },
      {
        context: '/foo.json',
        href: 'https://example.com',
        rel: 'example',
      }
    ]);

  });

  it('should ignore null links' , async() => {

    const input = {
      links: {
        self: 'https://example.org',
        prev: null,
        next: { href: 'https://example.com' },
      },
      data: [],
    };
    const r = await callFactory(input);
    expect(r.links.getAll()).to.eql([
      {
        context: '/foo.json',
        href: 'https://example.org',
        rel: 'self',
      },
      {
        context: '/foo.json',
        href: 'https://example.com',
        rel: 'next',
      }
    ]);
    expect(r.links.has('prev')).to.equal(false);
    expect(r.mayFollow('prev')).to.equal(undefined);
    expect(() => r.follow('prev')).to.throw(LinkNotFound);

  });

  it('should ignore null self links of collection members' , async() => {

    const input = {
      data: [
        {
          type: 'foo',
          id: 'bar',
          links: { self: null },
        },
        {
          type: 'foo',
          id: 'baz',
          links: { self: 'https://example.org' },
        },
      ],
    };
    const r = await callFactory(input);
    expect(r.links.getAll()).to.eql([
      {
        context: '/foo.json',
        href: 'https://example.org',
        rel: 'item',
      }
    ]);

  });

});

function callFactory(body: any): Promise<BaseState<any>> {

  const response = new Response(JSON.stringify(body));
  return factory(new Client('http://example/'), '/foo.json', response);

}
