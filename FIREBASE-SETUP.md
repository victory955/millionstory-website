# Firebase setup (project: millionstory)

Visitors never sign in. There is no Authentication step. Your Firebase config is already in `index.html` (search for `FB_CFG`).
Do these two things in the Firebase console (https://console.firebase.google.com > millionstory):

## 1. Create the database and the counter document
Build > Firestore Database > Create database (production mode, pick a region near your readers).
Then **Start collection**:
- Collection ID: `site`
- Document ID: `counts`
- Field 1: `counts`, type **map**, leave it empty
- Field 2: `lastKey`, type **string**, value `init`

## 2. Publish these security rules
Firestore Database > **Rules**, replace everything with this and click **Publish**:

    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {

        function validBump() {
          let d = request.resource.data;
          let k = d.lastKey;
          let delta = d.counts.get(k, 0) - resource.data.counts.get(k, 0);
          return d.keys().hasOnly(['counts', 'lastKey'])
            && k is string
            && k.matches('^[a-z0-9-]{1,100}$')
            && d.counts.diff(resource.data.counts).affectedKeys().hasOnly([k])
            && (delta == 1 || (k.matches('^like-.*') && delta == -1));
        }

        match /site/counts {
          allow read: if true;
          allow update: if validBump();
          allow create, delete: if false;
        }
      }
    }

This lets anyone read the counts, and change ONE counter at a time by exactly +1 (a view or a like) or -1 (taking a like back).
Nothing else in the database is reachable.

## How it works
- **Likes:** one counter per item (`like-<item>`). Liking adds 1, taking the like back subtracts 1. Each visitor's browser
  remembers what they liked so the heart stays filled. This is per browser only: clearing browser data or using another
  device lets the same person like again. That is accepted for this project.
- **Views:** every page view adds 1 to that item's counter.
- **Live counts:** the page listens to `site/counts`, so numbers change on screen without a refresh.
- **Number style:** 2,000 shows as `2k`, 12,345 as `12.3k`, 1,250,000 as `1.3M`. Under 1,000 the exact number is shown.
  Hovering over a like or view count shows the exact number.
- **Starting numbers:** the base likes/views in the site's code stay as the starting point; Firebase holds what readers add.

## Check it works
1. Deploy, open a feature page, click the heart, refresh: the heart stays filled and the count stays.
2. Firestore should show `site` > `counts` with a map containing `like-feature-...` or `like-author-...`.
3. Hover over the count to see the exact number (for example `8,839 likes`), since `8.8k` will not visibly change
   after a single like.

## If a like does not stay after a refresh
The site now shows a message when a like could not be saved. To see the reason, open a page with `?debug=1` on the end
(for example `https://millionstory.com/featured-author/natasha-l-black?debug=1`) and click the heart. The code in square
brackets tells you what is wrong:

| Code shown | Meaning | Fix |
|---|---|---|
| `permission-denied` | Firestore refused the write | Make sure the document `site/counts` exists (fields `counts` = map, `lastKey` = string) and the rules above are **published** |
| `not-found` | The `site/counts` document is missing | Create it as in step 1 |
| `unavailable` | Visitor offline, or a blocker stopped Firebase | Retry on another network or browser |

In the browser console (F12) you can also type `msFirebaseCheck()` and press Enter. It checks that Firebase loaded, that live
counts arrived and that a test write works (it adds a harmless counter called `diag-test`).
