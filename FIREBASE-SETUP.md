# Firebase setup (project: millionstory)

Your Firebase config is already in `index.html` (search for `FB_CFG`). Four things must be done in the Firebase console
(https://console.firebase.google.com > millionstory) before likes work. Nothing needs to change in the Netlify dashboard.

## 1. Turn on Anonymous sign-in
Build > Authentication > Get started > Sign-in method > **Anonymous** > Enable > Save.
This gives every visitor a private, invisible ID, which is how "one like per person" is enforced. Nobody has to log in.

## 2. Allow your website's domain
Authentication > Settings > **Authorized domains** > Add domain. Add `millionstory.com`, `www.millionstory.com`
and your Netlify address (for example `yoursite.netlify.app`). `localhost` is there by default.

## 3. Create the database and the counter document
Build > Firestore Database > Create database (production mode, pick a region near your readers).
Then **Start collection**:
- Collection ID: `site`
- Document ID: `counts`
- Field 1: `counts`, type **map**, leave it empty
- Field 2: `lastKey`, type **string**, value `init`

## 4. Publish these security rules
Firestore Database > **Rules**, replace everything with this and click **Publish**:

    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {

        function likeDocPath(k) {
          return /databases/$(database)/documents/likes/$(k + '__' + request.auth.uid);
        }

        function validBump() {
          let d = request.resource.data;
          let k = d.lastKey;
          let before = resource.data.counts.get(k, 0);
          let after = d.counts.get(k, 0);
          return d.keys().hasOnly(['counts', 'lastKey'])
            && k is string
            && k.matches('^[a-z0-9-]{1,100}$')
            && d.counts.diff(resource.data.counts).affectedKeys().hasOnly([k])
            && (
              k.matches('^like-.*')
                ? (request.auth != null && (
                    (after == before + 1 && !exists(likeDocPath(k)) && existsAfter(likeDocPath(k)))
                    || (after == before - 1 && exists(likeDocPath(k)) && !existsAfter(likeDocPath(k)))))
                : (after == before + 1 && !k.matches('^unlike-.*'))
            );
        }

        match /site/counts {
          allow read: if true;
          allow update: if validBump();
          allow create, delete: if false;
        }

        match /likes/{likeId} {
          allow read: if request.auth != null && resource.data.uid == request.auth.uid;
          allow create: if request.auth != null
            && request.resource.data.keys().hasOnly(['uid', 'item'])
            && request.resource.data.uid == request.auth.uid
            && request.resource.data.item is string
            && likeId == 'like-' + request.resource.data.item + '__' + request.auth.uid;
          allow delete: if request.auth != null && resource.data.uid == request.auth.uid;
          allow update: if false;
        }
      }
    }

## How it works
- **Likes:** clicking like writes one small document `likes/like-<item>__<your id>` and adds 1 to the counter in the same
  step. The rules refuse a second like from the same ID, and refuse any counter change that is not exactly +1 or -1.
  Clicking again removes your like and subtracts 1.
- **Views:** every page view adds 1 to that item's counter. Views are not limited per person.
- **Live counts:** the page listens to `site/counts`, so numbers change on screen without a refresh.
- **Starting numbers:** the base likes/views written in the site's code are still the starting point; Firebase holds only
  what readers add on top.

## Check it works
1. Deploy, open the site, like a feature, refresh: the like stays and the count stays.
2. Firestore should now show `likes` (a document for your like) and `site/counts` (with `like-feature-...`).
3. Open the site in a second browser: its count updates live when you like in the first. Liking in a private window counts
   as a different visitor, which is expected.
4. If a like does not save, open the browser console (F12). Warnings say whether it is sign-in, domain or rules.

## Limits to know
- "Once per person" means once per browser identity. Clearing site data or using another browser/device creates a new
  identity, so a determined person can like again. Stopping that completely needs real accounts.
- All counters share one document, which Firestore limits to about 1 write per second sustained. Fine for normal traffic;
  very busy launches would need split counters.
- To make abuse harder later, turn on Firebase **App Check**.
- Google Analytics (`measurementId`) is not started by this site. Adding it needs a cookie-consent step.
