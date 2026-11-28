const express = require('express');
const router = express.Router();

const APPS = {
  'user-app': {
    url: 'https://expo.dev/artifacts/eas/w__sQkhmXpK_Y2TpYUUBsKnTlohPTFU7TLkSWOHXBLI.apk',
    filename: 'CEP App.apk',
  },
  'admin-app': {
    url: 'https://expo.dev/artifacts/eas/nAs_rLPp3dohjpQaUAFczqJYZl6TnJHBAX4tC6WQW-s.apk',
    filename: 'Admin CEP.apk',
  },
};

router.get('/:app', async (req, res) => {
  const app = APPS[req.params.app];
  if (!app) {
    return res.status(404).json({ success: false, message: 'App not found' });
  }

  try {
    const upstream = await fetch(app.url, { redirect: 'follow' });
    if (!upstream.ok) {
      return res.status(502).json({ success: false, message: 'Failed to fetch app file' });
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', `attachment; filename="${app.filename}"`);
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);
  } catch (error) {
    res.status(502).json({ success: false, message: error.message });
  }
});

module.exports = router;
