import {writeFile} from 'node:fs/promises';
const email=process.env.OWNER_EMAIL;
if(!/^[a-zA-Z0-9.+_-]+@gmail\.com$/.test(email||'')) throw Error('Set OWNER_EMAIL to a personal Gmail address');
await writeFile('firestore.rules',`rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /readers/{uid}/items/{id} {
      function owner() {
        return request.auth != null && request.auth.uid == uid
          && request.auth.token.email_verified == true
          && request.auth.token.email == '${email}'
          && request.auth.token.firebase.sign_in_provider == 'google.com';
      }
      allow read: if owner();
      allow create, update: if owner() && id.matches('[0-9]{1,3}')
        && request.resource.data.keys().hasOnly(['done','checkedAt','note','noteAt','openedAt'])
        && request.resource.data.get('openedAt',0) is int
        && request.resource.data.done is bool
        && request.resource.data.checkedAt is int
        && request.resource.data.noteAt is int
        && request.resource.data.note is string
        && request.resource.data.note.size() <= 30000;
    }
  }
}`);
