import {describe, it, expect} from '#ketting-test';

import {Ketting} from 'ketting';

describe('Issuing a POST request without following', async () => {

  it('should return the state of the existing resource when a HTTP status 303 is received', async ({testApplicationUris}) => {
    const tenantUri = testApplicationUris.createTenantUri();
    const ketting = new Ketting(tenantUri + '/hal1.json');
    const existingState = await ketting.go('hal2.json').get();

    const state = await ketting.go('see-other').post({
      data: { title: 'Posted resource' }
    });

    expect(state.uri).to.equal(tenantUri + '/hal2.json');
    expect(state.data).to.eql(existingState.data);
  });

  it('should keep the URI of the resource when there was no redirection', async ({testApplicationUris}) => {
    const tenantUri = testApplicationUris.createTenantUri();
    const resource = new Ketting(tenantUri + '/hal1.json').go();

    const state = await resource.post({
      data: { title: 'Posted resource' }
    });

    expect(state.uri).to.equal(tenantUri + '/hal1.json');
  });

});
