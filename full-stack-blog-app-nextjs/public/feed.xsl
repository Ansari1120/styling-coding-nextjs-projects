<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/rss/channel">
    <html lang="en">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title><xsl:value-of select="title"/> – RSS feed</title>
        <style>
          body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#fff;color:#111}
          main{max-width:720px;margin:0 auto;padding:32px 20px}
          .note{background:#f4f4f5;border:1px solid #e4e4e7;border-radius:10px;padding:14px 16px;font-size:14px;color:#3f3f46}
          h1{margin:24px 0 4px;font-size:28px}
          .sub{color:#52525b;margin:0 0 24px}
          article{padding:16px 0;border-top:1px solid #e4e4e7}
          article h2{margin:0 0 4px;font-size:18px}
          a{color:#2563eb;text-decoration:none} a:hover{text-decoration:underline}
          time{font-size:13px;color:#71717a}
          p{margin:6px 0 0;color:#3f3f46;line-height:1.55}
        </style>
      </head>
      <body>
        <main>
          <div class="note">This is an RSS feed. Copy this page's URL into a feed reader to subscribe to new posts.</div>
          <h1><xsl:value-of select="title"/></h1>
          <p class="sub"><xsl:value-of select="description"/> · <a href="{link}">Visit site</a></p>
          <xsl:for-each select="item">
            <article>
              <h2><a href="{link}"><xsl:value-of select="title"/></a></h2>
              <time><xsl:value-of select="pubDate"/></time>
              <p><xsl:value-of select="description"/></p>
            </article>
          </xsl:for-each>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
