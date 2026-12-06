---
title: "Immersive Translation"
description: "Set up Apertis as the service provider in the Immersive Translation extension for bilingual webpage, subtitle and PDF translation."
---

# Immersive Translation

This is a **bilingual translation extension**. Unlike traditional **Google Translate** which directly overlays translations on the original text, requiring you to revert the translation to view the original text, Immersive Translation **inserts translations below the original text** for bilingual parallel reading. When translations are confusing, you can directly reference the original text. Additionally, Immersive Translation **supports current popular large language models** such as `GPT-5.5`, `Gemini 3.5 Flash`, etc., significantly improving translation accuracy.

Besides webpage translation, Immersive Translation officially provides features like: **full PDF translation**, **real-time YouTube subtitle translation**, and **EPUB e-book translation**. Below, we'll detail how to install and use the models provided by **Apertis**.

### Getting the Immersive Translation Extension

First, search for "Immersive Translation" in the Google or Edge extension store. The Google [installation link](https://chromewebstore.google.com/detail/%E6%B2%89%E6%B5%B8%E5%BC%8F%E7%BF%BB%E8%AD%AF-%E7%B6%B2%E9%A0%81%E7%BF%BB%E8%AD%AF%E6%93%B4%E5%85%85-pdf%E7%BF%BB%E8%AD%AF-%E5%85%8D%E8%B2%BB/bpoadfkcbjbfhfodiogcnhhhpibjhbnh) is here, follow the standard extension installation steps.

![](https://hackmd.io/_uploads/Sy__11WL1g.png)
![](https://hackmd.io/_uploads/ry8_lVdoA.png)

### Setting Up the Service Provider - Apertis

After installation, you should find Immersive Translation in the top right corner. Click it and select 【Options】 in the bottom left.

![](https://hackmd.io/_uploads/HJ4O-VuoC.png)

Please log in to your account in the basic settings, choosing any login method. Although you won't use the subscription features, login is required to use the extension.

![](https://hackmd.io/_uploads/B1YpWE_oA.png)

In the service provider selection below, choose 【Custom API Key】 and click 【Show More Options】

- **APIKEY**: Enter your Apertis Key
- **Model**: Choose one from gpt-5.4-mini (recommended), gpt-5.4-nano
- **Custom API URL**: `https://api.apertis.ai`

![](https://hackmd.io/_uploads/SkNYXNdo0.png)

![](https://hackmd.io/_uploads/H1de44uoC.png)

After entering, click 【Test Service】 in the top right. A successful validation message indicates it's ready to use.

![](https://hackmd.io/_uploads/SkL44VdiC.png)

### Setting Up Models - Claude, Gemini

In the same interface, but with changes to the model section.

- **APIKEY**: Enter your Apertis Key
- **Model**: Please select 【Set More Models】
- **Custom API URL**: `https://api.apertis.ai`

![](https://hackmd.io/_uploads/B1PfrNOsR.png)

Enter `gemini-3.5-flash, glm-4.7-flash, claude-haiku-4-5` in the box and save.

![](https://hackmd.io/_uploads/rJmIr4_iA.png)

Subsequently, three additional models will appear in the original 【Model】 selection area.

![](https://hackmd.io/_uploads/Hyv_IN_iR.png)

### Using Webpage Translation

Go to the webpage you want to translate, press 【Alt + A】 or click the **floating icon on the right side of the screen** to start using it.

![](https://hackmd.io/_uploads/HJQxwNdo0.png)

### Real-time Subtitle Translation

Here you can see the supported video websites.

![](https://hackmd.io/_uploads/ByT7uNdiC.jpg)

Find a video on Youtube that has subtitles (any language works). You'll find the Immersive Translation 【Bilingual Subtitles】 icon in the bottom right. Click to select translate subtitles to use.

![](https://hackmd.io/_uploads/BJy9MA2qR.png)

![](https://hackmd.io/_uploads/BJlgXQRhqA.png)

### Translating PDF Documents

Click the icon in the top right corner, select 【PDF/epub】 to enter the PDF translation interface. If the current page is a PDF, the system will automatically redirect to this interface for translation.

![](https://hackmd.io/_uploads/HJGmDN_jC.png)

Upload the PDF document you want to translate.

![](https://hackmd.io/_uploads/H1AZER39C.png) 
