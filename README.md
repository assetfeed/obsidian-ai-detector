# AI Detector by AssetFeed

Checks the current note or the selected text with the AssetFeed AI Detector and shows the AI-written share, the verdict and the flagged paragraphs.

## Use

1. Create an API key at [assetfeed.com/api-keys](https://assetfeed.com/api-keys?utm_source=obsidian-ai-detector&utm_medium=readme) and paste it into the plugin settings.
2. Open a note and run **Check note for AI writing** from the command palette. To check part of a note, select the text and run **Check selection for AI writing**.
3. A window shows the AI-written share, the verdict and the paragraphs the detector flagged as AI-written or unsure.

The detector reads English text only and needs at least 50 words. The result is a probabilistic estimate, not proof. Frontmatter is not sent.

## Network use and privacy

- The text you check is sent to `https://api.assetfeed.com/api/v1/ai-detector/checks`. Nothing is sent until you run a command.
- An AssetFeed API key is required. It is stored unencrypted in the plugin's data file in your vault (.obsidian/plugins/assetfeed-ai-detector/data.json) and sent as a bearer token with each check.
- Each check uses AssetFeed credits; a text that can't be scored, such as one that is too short or not in English, is not charged. Pricing: [assetfeed.com/pricing](https://assetfeed.com/pricing?utm_source=obsidian-ai-detector&utm_medium=readme).
- AssetFeed does not save AI detector checks made with an API key or keep their text; they appear only in the request log (endpoint, time, status, duration). AssetFeed does not train its models on these checks ([inference data policy](https://assetfeed.com/inference-data-policy?utm_source=obsidian-ai-detector&utm_medium=readme), section 4).
- API details: [assetfeed.com/ai-content-detector/api](https://assetfeed.com/ai-content-detector/api?utm_source=obsidian-ai-detector&utm_medium=readme). Get a key: [assetfeed.com/api-keys](https://assetfeed.com/api-keys?utm_source=obsidian-ai-detector&utm_medium=readme). Privacy policy: [assetfeed.com/privacy-policy](https://assetfeed.com/privacy-policy?utm_source=obsidian-ai-detector&utm_medium=readme).

## Install

Search for "AI Detector by AssetFeed" under Settings, Community plugins. To install by hand, copy `main.js`, `manifest.json` and `styles.css` from a release into `<vault>/.obsidian/plugins/assetfeed-ai-detector/`.

## Develop

`npm install`, `npm run build`, `npm test`.

## License

MIT. Made by [AssetFeed](https://assetfeed.com?utm_source=obsidian-ai-detector&utm_medium=readme).
