# Jobwatch

A free daily list of early-career tech jobs in India (0 to 2 years of experience), read from companies' own careers pages. No sign-up is required. Saved jobs stay in your browser.

- [Live job board](https://harsh7raj.github.io/jobwatch/)
- [Telegram channel](https://telegram.me/job_watch): one post each evening, with the full list as a PDF

This repository holds the website and the schedule that updates it. Every role links to the employer's own posting: check there that it is still open and that you are eligible.

The hosted board and its dated editions share a visitor counter. A random ID stored in your browser lets the counter recognize repeat visits. While the board is visible, it connects to [SSPS](https://usessps.com/) with that ID. The displayed totals are approximate. Clearing browser data or switching devices can count you again. Downloaded editions work offline.

## If you run a careers site

The crawler identifies itself as `jobwatch/2.0 (+https://github.com/harsh7raj/jobwatch)`. It keeps a gap between requests to the same host, honours `Retry-After`, obeys robots.txt and never pretends to be a browser. To have your site left out, or to report a wrong listing, [open an issue](https://github.com/harsh7raj/jobwatch/issues).
