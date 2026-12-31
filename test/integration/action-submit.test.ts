import {expect, describe, it} from '#ketting-test';

import {Ketting} from 'ketting';

describe('Invoking submit on an action', async () => {

  it('should return the state of the existing resource when an HTTP status 303 is received', async ({testApplicationUris}) => {
    const serverUri = testApplicationUris.createTenantUri();
    const ketting = new Ketting(serverUri + '/hal-forms.json');
    const existingState = await ketting.go('hal2.json').get();

    const state = await ketting.go().get();
    const submittedState = await state.action('createExisting').submit({title: 'Posted resource'});

    expect(submittedState.uri).to.eq(serverUri + '/hal2.json');
    expect(submittedState.data).to.eql(existingState.data);
  });

  it('should keep the URI of the action when there was no redirection', async ({testApplicationUris}) => {
    const serverUri = testApplicationUris.createTenantUri();
    const ketting = new Ketting(serverUri + '/hal-forms.json');

    const state = await ketting.go().get();
    const submittedState = await state.action('create').submit({title: 'Posted resource'});

    expect(submittedState.uri).to.eq(serverUri + '/hal-forms.json');
  });

});
