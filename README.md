# Merry Commit

A Christmas tree made of your week. Enter a GitHub username or an X handle; the people you dealt with most hang on the tree and the closest one sits on the star.

- GitHub: built in the browser from public events (last 7 days, widened to 30 if quiet) and the contribution calendar.
- X: `api/circle.js` reads the last 7 days of replies, mentions and quotes. It needs an `X_BEARER_TOKEN` environment variable (official X API, pay per use). Without it, visitors add their people by hand.
- Gifts: open an issue titled `gift for @username`.

Test: `node circle.test.mjs`
