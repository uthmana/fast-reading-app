# AI Video Üretici Promptları – Kategori Tanıtım Videoları

Bu promptlar, [kategori-video-senaryolari.md](kategori-video-senaryolari.md) dosyasındaki senaryolardan hazırlandı. Herhangi bir yapay zekâ video üreticisinde kullanılabilirler: Gemini/Veo, Sora, Runway, Kling, Pika, Luma, Hailuo ve diğerleri.

## Kullanım

1. **Her çekim için ayrı video üretin.** Aşağıdaki her kod bloğu tek bir çekimdir. Bloğu olduğu gibi kopyalayıp yapıştırın. Ayarlar: 16:9 oran, 1080p (varsa), blokta yazan süre (5–8 sn).
2. **Ses:**
   - Araç ses üretebiliyorsa (ör. Veo 3, Sora 2, Kling), bloğun tamamını yapıştırın. Türkçe seslendirme videoyla birlikte gelir.
   - Araç sessiz video üretiyorsa, `Voiceover` satırını silin. Tırnak içindeki Türkçe metni bir TTS aracında seslendirin (ör. Gemini TTS / Google AI Studio, ElevenLabs).
   - **Tüm çekimlerde aynı sesi kullanın.**
3. **Görsel tutarlılık:**
   - `Style` satırı her blokta aynıdır. Videolar birbirine benzesin diye bu satırı değiştirmeyin.
   - Öğrenci görünen çekimlerde `Character` satırı da hep aynıdır. Araç referans görsel kabul ediyorsa, ilk iyi çıkan karedeki öğrenciyi sonraki çekimlerde referans olarak verin.
4. **Ekranda yazı istemeyin.** Yapay zekâ yazıları genelde bozuk üretir; bu yüzden promptlarda kelimeler şekil/çubuk olarak tarif edildi. Başlıkları, egzersiz adlarını ve Türkçe altyazıyı montajda (CapCut vb.) siz ekleyin.
5. **Montaj:**
   - Dosyaları çekim kimliğiyle adlandırın (`goz-01.mp4`, `goz-02.mp4` …) ve sırayla dizin.
   - Başa ve sona giriş/kapanış kartını ekleyin. Kartların içeriği senaryo dosyasındaki **Ortak kurallar** bölümünde yazıyor.
6. **Beğenmediğiniz çekim olursa** aynı promptla yeniden üretin. Önce 2–3 çekimle deneme yapın; stil uygun değilse `Style` satırını bir kez düzeltip sonra hepsini üretin.

**Not:** Bu araçlar uygulamanın gerçek ekranını gösteremez; egzersizlerin fikrini canlandırır. İsterseniz egzersiz çekimlerinin yerine uygulamadan alınmış ekran kayıtlarını koyabilirsiniz. Ses ve sıralama aynı kalır.

## Ortak satırlar

Bu satırlar her blokta tekrar ediliyor. Burada yalnızca bilgi için gösteriliyor.

```text
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "…"
```

---

## Göz Egzersizleri (19 çekim, ~1:59)

```text
[goz-01] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: Close-up of the student looking at the laptop; a soft glowing eye icon appears beside them and the background gently brightens.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Merhaba! Hızlı okumanın ilk adımı gözlerinizi hazırlamaktır."
```

```text
[goz-02] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A large stylised eye in the centre; thin orange lines shoot outward from it in all directions, then a wide circle of vision expands around it.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Göz egzersizleri gözünüze hız ve çeviklik kazandırır, göz kaslarınızı güçlendirir ve aynı anda daha geniş bir alanı görmenizi sağlar."
```

```text
[goz-03] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A simple settings panel slides in from the right: a navy slider handle moves from left to right and a row of five small dots fills up one by one in orange.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Her egzersizin ayarlar panelinden hızı ve seviyeyi seçebilirsiniz."
```

```text
[goz-04] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Five steps of a staircase rise from left to right; a small orange ball hops calmly up the steps, pausing on each one.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Birinci seviyeden başlayın ve kendinizi rahat hissettikçe beşinci seviyeye kadar kademe kademe ilerleyin."
```

```text
[goz-05] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: The student sits upright with the head perfectly still; only their eyes move left and right, shown with a soft highlight on the eyes.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Egzersiz sırasında başınızı sabit tutun, yalnızca gözlerinizi hareket ettirin."
```

```text
[goz-06] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A white rectangular screen area; a small orange ball jumps from the top-left corner to the top-right, then bottom-left, then bottom-right, in a steady rhythm.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Göz Kaslarını Geliştirme. Ekrandaki nesne köşelere ve kenarlara sırayla atlar."
```

```text
[goz-07] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The same orange ball now moves in different patterns: a zigzag down the screen, then a diagonal cross; a stylised eye in the corner follows it smoothly.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Başınızı oynatmadan, sadece gözlerinizle nesneyi takip edin. Farklı hareket tiplerini deneyerek gözünüzü her yöne çalıştırabilirsiniz."
```

```text
[goz-08] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A thin navy square frame in the centre containing a 3 by 3 grid of small navy blocks that change shape every half second; a tiny dot marks the centre.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Aktif Görme Alanını Genişletme Bir. Çerçevenin içinde sayılar belirli aralıklarla değişir."
```

```text
[goz-09] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The grid grows to 5 by 5 and the frame widens; a soft circle of focus expands from the centre dot until it covers the whole grid.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Gözünüzü merkeze sabitleyin ve bakışınızı kaydırmadan tablodaki sayıların hepsini görmeye çalışın. Tablo büyüdükçe görme alanınız da genişler."
```

```text
[goz-10] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A solid orange square with rounded corners in the centre of a white background grows step by step, larger and larger, then resets to small.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Aktif Görme Alanını Genişletme İki. Ortadaki renkli kutu adım adım büyür."
```

```text
[goz-11] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The growing square is shown with all four edges gently glowing at the same time while a small dot stays fixed in its centre.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Gözünüzü kutunun merkezinde tutun ve kutunun kenarlarını aynı anda algılamaya çalışın."
```

```text
[goz-12] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Nested square outlines in green appear one after another from the centre outward, each one larger than the last, like ripples.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Aktif Görme Alanını Genişletme Üç. İç içe kareler merkezden dışa doğru çoğalır."
```

```text
[goz-13] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: All the nested squares are visible; the outermost square glows softly while a fixed dot remains at the centre.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Bakışınızı merkezden ayırmadan en dıştaki kareyi de görebildiğinizi fark edeceksiniz."
```

```text
[goz-14] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A thin vertical grey line down the middle of a white screen; on its left and right two short dark word-shaped bars appear and change every second.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Satır Boyu Görme. Ortadaki çizgiye bakın. Çizginin sağında ve solunda beliren iki kelimeyi gözünüzü kaydırmadan okumaya çalışın."
```

```text
[goz-15] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The two word-shaped bars slowly move further apart from the centre line while a wide orange arc above them stretches to cover both.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Kelimeler arasındaki mesafe arttıkça bir bakışta okuduğunuz alan genişler."
```

```text
[goz-16] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A small round orange icon pops alternately at the far left and far right of the screen in a steady rhythm, with a subtle pulse on each beat.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Metronom. Nesne, her tık sesiyle sağ ve sol arasında yer değiştirir. Gözünüzü ritme uydurun."
```

```text
[goz-17] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The left-right pops get faster; faint horizontal lines like lines of text appear behind them and a stylised eye follows the rhythm.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Ritim hızlandıkça gözünüzün satırlar arasındaki geçişi de hızlanır."
```

```text
[goz-18] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: The student practises at the laptop; a simple round clock icon beside them shows a short quarter-hour segment filling in orange.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Bu egzersizleri her gün on ile on beş dakika yapmanız yeterlidir."
```

```text
[goz-19] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: The student closes their eyes briefly and stretches, then smiles and turns back to the laptop with energy; warm light.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Gözleriniz yorulursa kısa bir mola verin. Şimdi ilk egzersize başlayın!"
```

---

## Beyin Egzersizleri (15 çekim, ~1:35)

```text
[beyin-01] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: The student reads at the laptop; a soft glowing brain illustration appears above their head and connects to their eyes with a thin orange line.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Hızlı okuma yalnızca gözle değil, beyinle yapılır. Gözünüz ne kadar hızlı görürse görsün, beyniniz o bilgiyi aynı hızla işlemelidir."
```

```text
[beyin-02] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A stylised brain in navy lights up section by section in orange, with small sparks travelling between the sections.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Beyin egzersizleri dikkatinizi, odaklanmanızı ve algı hızınızı geliştirir."
```

```text
[beyin-03] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Two large rounded buttons side by side: a green one on the left with a check mark and a red one on the right with a cross; a hand cursor taps the green one.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Bu egzersizlerde cevabınızı ekrandaki yeşil Doğru ve kırmızı Yanlış butonlarıyla verirsiniz."
```

```text
[beyin-04] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Close-up of a keyboard: the left arrow key glows green, then the right arrow key glows red.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Klavyede sol ok tuşu Doğru, sağ ok tuşu Yanlış demektir."
```

```text
[beyin-05] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A small scoreboard with a green tally, a red tally and a navy total ticking up one by one.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Doğru ve yanlış cevaplarınız ile net puanınız anlık olarak sayılır."
```

```text
[beyin-06] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A large bold word-shaped bar painted in blue appears in the centre; next to it a small red paint swatch suggests the word means a different colour.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Doğru Rengi Bul. Ekranda bir renk adı belirir, ama yazının rengi her zaman o renk olmayabilir."
```

```text
[beyin-07] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The bar changes colour each second; when its colour matches the paint swatch the green button glows, when it does not the red button glows.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Kelimenin yazıldığı renk, kelimenin anlamıyla aynıysa Doğru'ya, farklıysa Yanlış'a basın."
```

```text
[beyin-08] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A word-shaped bar in blue next to a red swatch; the red button lights up, and a small countdown ring around the screen empties.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Örneğin kırmızı kelimesi mavi yazılmışsa cevap Yanlış'tır. Süre dolmadan cevap vermeye çalışın."
```

```text
[beyin-09] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Three dark word-shaped bars appear in a row across the centre of a white screen.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Doğru Kelimeyi Bil. Ekranda birkaç kelime yan yana belirir."
```

```text
[beyin-10] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Three identical bars appear and the green button glows; then three bars where one has a different shape appear and the red button glows.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Kelimelerin hepsi aynıysa Doğru'ya, aralarında farklı olan varsa Yanlış'a basın."
```

```text
[beyin-11] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The row grows from three to five word-shaped bars; a single quick glance line sweeps across them all at once.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Zorluk arttıkça kelime sayısı da artar. Bu egzersiz kelimeleri tek bakışta tanımanızı sağlar."
```

```text
[beyin-12] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Many small navy and orange symbols of two different shapes are scattered across a white screen; below them a highlighted badge shows one of the shapes.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Doğru Sayıyı Bul. Ekrana iki farklı harf dağınık şekilde yerleşir. Aşağıda hangi harfi sayacağınız yazar."
```

```text
[beyin-13] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The highlighted symbols pulse one by one as they are counted; a countdown ring shrinks, an input box fills and an orange confirm button is pressed.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "O harften kaç tane olduğunu süre bitmeden sayın, sayıyı kutuya yazın ve Doğrula butonuna basın."
```

```text
[beyin-14] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: The student answers quickly and carefully at the laptop; a stopwatch and a target icon float beside them.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Hızlı ama dikkatli olun: amaç hem hızlı hem doğru cevap vermektir."
```

```text
[beyin-15] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: A simple bar of progress rises day by day beside the student, who smiles with satisfaction.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Net puanınızı her gün biraz daha yükseltmeye çalışın!"
```

---

## Kelime Egzersizleri (12 çekim, ~1:23)

```text
[kelime-01] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A dark word-shaped bar flashes in the centre of a white screen for a split second and disappears, then another one flashes, like a camera shutter.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Kelime egzersizleri takistoskop yöntemiyle çalışır. Kelime veya kelime grupları ekranda çok kısa bir süre görünür ve kaybolur."
```

```text
[kelime-02] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: The student looks at the laptop; quick flashes of word-shaped bars appear on screen and a light bulb icon glows beside the student.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Böylece gözünüz kelimeleri tek tek hecelemeden, bir bakışta tanımayı öğrenir."
```

```text
[kelime-03] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A settings panel with three controls: a speed slider, a counter going from one to three and a text-size control making a sample bar larger.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Ayarlar panelinden kelimelerin ekranda kalma süresini, aynı anda kaç kelime gösterileceğini ve yazı boyutunu seçebilirsiniz."
```

```text
[kelime-04] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The speed slider moves step by step toward fast while the number of flashed bars grows from one to three.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Kolay bir ayarla başlayın, başarılı oldukça süreyi kısaltın ve kelime sayısını artırın."
```

```text
[kelime-05] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Word-shaped bars flash one after another exactly in the centre of the screen, appearing and disappearing in a steady rhythm.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Hızlı Görme. Kelimeler ekranın ortasında art arda belirip kaybolur."
```

```text
[kelime-06] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A stylised eye stays fixed on the centre; the flashes get shorter and faster while a small speed gauge needle rises.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Gözünüzü merkezde tutun ve her kelimeyi göründüğü anda okumaya çalışın. Süre kısaldıkça görme hızınız artar."
```

```text
[kelime-07] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Word-shaped bars flash at random spots across the screen, top-left, bottom-right, centre; a stylised eye jumps quickly to each one.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Göz Çevikliğini Artırma. Bu kez kelimeler ekranın farklı yerlerinde belirir. Gözünüzle kelimeyi hızla yakalayın ve okuyun."
```

```text
[kelime-08] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Faint horizontal lines like a page of text; the eye jumps precisely from one point on a line to the next, leaving small orange markers.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Bu egzersiz gözünüzün satır üzerinde hızlı ve isabetli hareket etmesini sağlar."
```

```text
[kelime-09] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A word-shaped bar flashes briefly, then a clean answer card with an empty input box and a blinking cursor slides up.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Seviyenizi Yükseltin. Kelime kısa bir süre gösterilir, ardından gördüğünüz kelime ne idi diye sorulur."
```

```text
[kelime-10] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The answer box fills in, then a result card appears with a circular percentage ring filling in green and a speed gauge.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Gördüğünüz kelimeyi yazın. Test sonunda doğru oranınızı ve görme hızınızı görürsünüz."
```

```text
[kelime-11] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A smooth line chart on a white card rises gently from left to right in orange over several days.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Sonuçlarınız kaydedilir. Gelişim Durumunuz sayfasından zaman içindeki ilerlemenizi takip edebilirsiniz."
```

```text
[kelime-12] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: The student practises briefly at the laptop each day (quick day-to-day transitions), then raises a fist happily.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Her gün birkaç dakika bile çalışmak gözünüzün kelimeleri tanıma hızını belirgin şekilde artırır. Haydi, başlayalım!"
```

---

## Metin Egzersizleri (14 çekim, ~1:27)

```text
[metin-01] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: The student reads a document on the laptop; the page is shown as neat grey lines of text.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Metin egzersizleri, öğrendiklerinizi gerçek bir metin üzerinde uygular."
```

```text
[metin-02] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A page of grey text lines; instead of single dots moving word by word, wide blue blocks covering two or three words glide smoothly along each line.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Amaç kelimeleri tek tek değil, gruplar halinde okumak ve gözünüzün metin üzerinde akıcı şekilde ilerlemesini sağlamaktır."
```

```text
[metin-03] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A settings panel slides in: a dropdown opens and closes, a text-size control enlarges sample lines, a speed slider moves and a counter shows three.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Önce ayarlar panelinden bir kategori ve makale seçin. Ardından yazı boyutunu, okuma hızını ve aynı anda vurgulanacak kelime sayısını belirleyin."
```

```text
[metin-04] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The blue highlight block on a text line widens from two words to three, then four.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "İki üç kelimelik bloklarla başlayıp zamanla artırabilirsiniz."
```

```text
[metin-05] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A full page of grey text lines stays visible; a navy-blue highlight block moves steadily along the lines from left to right, line by line.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Silinmeden Blok Okuma. Metnin tamamı ekranda kalır, okunacak kelime grubu mavi renkle vurgulanır."
```

```text
[metin-06] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A stylised eye follows the moving blue block in rhythm, each block taking one quick glance.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Gözünüzü vurgunun hızına uydurun ve her bloğu tek bakışta okuyun."
```

```text
[metin-07] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A page of grey text lines with a navy-blue highlight block moving along; every part behind the block disappears, leaving empty white space.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Silinerek Blok Okuma. Bu kez okuduğunuz kısımlar ekrandan silinir."
```

```text
[metin-08] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: An arrow tries to point backwards to the empty space but fades away; a forward arrow glows orange as the block moves on.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Geri dönüp tekrar okuma imkânı olmadığı için gözünüz yalnızca ileriye bakmayı öğrenir."
```

```text
[metin-09] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A small orange trophy or star appears above a forward-moving reading block.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Bu, hızlı okumanın en önemli alışkanlıklarından biridir."
```

```text
[metin-10] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A plain white screen where only a single navy-blue block of text is visible, jumping forward along invisible lines; everything else is hidden.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Odaklı Blok Okuma. Ekranda sadece okumanız gereken blok görünür, metnin geri kalanı gizlenir."
```

```text
[metin-11] 5s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: Soft focus rings close in around the single blue block while the rest of the screen stays calm and empty.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Dikkatinizi dağıtan hiçbir şey olmadan tamamen o bloğa odaklanın."
```

```text
[metin-12] 6s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: A page of very faint grey text lines; one group of two or three words at a time becomes dark and sharp as it moves along the lines.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Grup Okuma. Metnin tamamı soluk görünür, okunan kelime grubu ise belirginleşir."
```

```text
[metin-13] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Visual: The dark word group flows naturally along the faded lines; a speed gauge and a light bulb icon rise together beside the page.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Bu, normal okumaya en yakın egzersizdir. Kelimeleri anlam grupları halinde okuyarak hem hızınızı hem de anladığınızı artırırsınız."
```

```text
[metin-14] 8s
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Visual: The student finishes reading with a smile; a speed gauge beside them moves up step by step and a small check mark appears.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute): "Hızınızı adım adım artırın ve okuduğunuzu anlamayı unutmayın. Gelişiminizi Okuma Hızı Testi ile ölçebilirsiniz. Başarılar!"
```

---

## Uzun video üretebilen araçlar için tek prompt

Bazı araçlar uzun video üretebilir veya senaryodan video hazırlar (ör. Sora'nın uzun klipleri, InVideo, HeyGen, Synthesia). Bu araçlarda her kategori için aşağıdaki tek promptu kullanın.

### Göz Egzersizleri

```text
Create a 1:59 educational explainer video titled "Göz Egzersizleri" for a Turkish speed-reading course.
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Scenes (in order):
1. (0–5s) Close-up of the student looking at the laptop; a soft glowing eye icon appears beside them and the background gently brightens.
2. (5–13s) A large stylised eye in the centre; thin orange lines shoot outward from it in all directions, then a wide circle of vision expands around it.
3. (13–18s) A simple settings panel slides in from the right: a navy slider handle moves from left to right and a row of five small dots fills up one by one in orange.
4. (18–24s) Five steps of a staircase rise from left to right; a small orange ball hops calmly up the steps, pausing on each one.
5. (24–29s) The student sits upright with the head perfectly still; only their eyes move left and right, shown with a soft highlight on the eyes.
6. (29–35s) A white rectangular screen area; a small orange ball jumps from the top-left corner to the top-right, then bottom-left, then bottom-right, in a steady rhythm.
7. (35–43s) The same orange ball now moves in different patterns: a zigzag down the screen, then a diagonal cross; a stylised eye in the corner follows it smoothly.
8. (43–49s) A thin navy square frame in the centre containing a 3 by 3 grid of small navy blocks that change shape every half second; a tiny dot marks the centre.
9. (49–57s) The grid grows to 5 by 5 and the frame widens; a soft circle of focus expands from the centre dot until it covers the whole grid.
10. (57–63s) A solid orange square with rounded corners in the centre of a white background grows step by step, larger and larger, then resets to small.
11. (63–69s) The growing square is shown with all four edges gently glowing at the same time while a small dot stays fixed in its centre.
12. (69–75s) Nested square outlines in green appear one after another from the centre outward, each one larger than the last, like ripples.
13. (75–81s) All the nested squares are visible; the outermost square glows softly while a fixed dot remains at the centre.
14. (81–89s) A thin vertical grey line down the middle of a white screen; on its left and right two short dark word-shaped bars appear and change every second.
15. (89–94s) The two word-shaped bars slowly move further apart from the centre line while a wide orange arc above them stretches to cover both.
16. (94–102s) A small round orange icon pops alternately at the far left and far right of the screen in a steady rhythm, with a subtle pulse on each beat.
17. (102–107s) The left-right pops get faster; faint horizontal lines like lines of text appear behind them and a stylised eye follows the rhythm.
18. (107–113s) The student practises at the laptop; a simple round clock icon beside them shows a short quarter-hour segment filling in orange.
19. (113–119s) The student closes their eyes briefly and stretches, then smiles and turns back to the laptop with energy; warm light.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute):
"Merhaba! Hızlı okumanın ilk adımı gözlerinizi hazırlamaktır. Göz egzersizleri gözünüze hız ve çeviklik kazandırır, göz kaslarınızı güçlendirir ve aynı anda daha geniş bir alanı görmenizi sağlar. Her egzersizin ayarlar panelinden hızı ve seviyeyi seçebilirsiniz. Birinci seviyeden başlayın ve kendinizi rahat hissettikçe beşinci seviyeye kadar kademe kademe ilerleyin. Egzersiz sırasında başınızı sabit tutun, yalnızca gözlerinizi hareket ettirin. Göz Kaslarını Geliştirme. Ekrandaki nesne köşelere ve kenarlara sırayla atlar. Başınızı oynatmadan, sadece gözlerinizle nesneyi takip edin. Farklı hareket tiplerini deneyerek gözünüzü her yöne çalıştırabilirsiniz. Aktif Görme Alanını Genişletme Bir. Çerçevenin içinde sayılar belirli aralıklarla değişir. Gözünüzü merkeze sabitleyin ve bakışınızı kaydırmadan tablodaki sayıların hepsini görmeye çalışın. Tablo büyüdükçe görme alanınız da genişler. Aktif Görme Alanını Genişletme İki. Ortadaki renkli kutu adım adım büyür. Gözünüzü kutunun merkezinde tutun ve kutunun kenarlarını aynı anda algılamaya çalışın. Aktif Görme Alanını Genişletme Üç. İç içe kareler merkezden dışa doğru çoğalır. Bakışınızı merkezden ayırmadan en dıştaki kareyi de görebildiğinizi fark edeceksiniz. Satır Boyu Görme. Ortadaki çizgiye bakın. Çizginin sağında ve solunda beliren iki kelimeyi gözünüzü kaydırmadan okumaya çalışın. Kelimeler arasındaki mesafe arttıkça bir bakışta okuduğunuz alan genişler. Metronom. Nesne, her tık sesiyle sağ ve sol arasında yer değiştirir. Gözünüzü ritme uydurun. Ritim hızlandıkça gözünüzün satırlar arasındaki geçişi de hızlanır. Bu egzersizleri her gün on ile on beş dakika yapmanız yeterlidir. Gözleriniz yorulursa kısa bir mola verin. Şimdi ilk egzersize başlayın!"
```

### Beyin Egzersizleri

```text
Create a 1:35 educational explainer video titled "Beyin Egzersizleri" for a Turkish speed-reading course.
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Scenes (in order):
1. (0–8s) The student reads at the laptop; a soft glowing brain illustration appears above their head and connects to their eyes with a thin orange line.
2. (8–13s) A stylised brain in navy lights up section by section in orange, with small sparks travelling between the sections.
3. (13–19s) Two large rounded buttons side by side: a green one on the left with a check mark and a red one on the right with a cross; a hand cursor taps the green one.
4. (19–25s) Close-up of a keyboard: the left arrow key glows green, then the right arrow key glows red.
5. (25–31s) A small scoreboard with a green tally, a red tally and a navy total ticking up one by one.
6. (31–39s) A large bold word-shaped bar painted in blue appears in the centre; next to it a small red paint swatch suggests the word means a different colour.
7. (39–45s) The bar changes colour each second; when its colour matches the paint swatch the green button glows, when it does not the red button glows.
8. (45–51s) A word-shaped bar in blue next to a red swatch; the red button lights up, and a small countdown ring around the screen empties.
9. (51–56s) Three dark word-shaped bars appear in a row across the centre of a white screen.
10. (56–62s) Three identical bars appear and the green button glows; then three bars where one has a different shape appear and the red button glows.
11. (62–68s) The row grows from three to five word-shaped bars; a single quick glance line sweeps across them all at once.
12. (68–76s) Many small navy and orange symbols of two different shapes are scattered across a white screen; below them a highlighted badge shows one of the shapes.
13. (76–84s) The highlighted symbols pulse one by one as they are counted; a countdown ring shrinks, an input box fills and an orange confirm button is pressed.
14. (84–90s) The student answers quickly and carefully at the laptop; a stopwatch and a target icon float beside them.
15. (90–95s) A simple bar of progress rises day by day beside the student, who smiles with satisfaction.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute):
"Hızlı okuma yalnızca gözle değil, beyinle yapılır. Gözünüz ne kadar hızlı görürse görsün, beyniniz o bilgiyi aynı hızla işlemelidir. Beyin egzersizleri dikkatinizi, odaklanmanızı ve algı hızınızı geliştirir. Bu egzersizlerde cevabınızı ekrandaki yeşil Doğru ve kırmızı Yanlış butonlarıyla verirsiniz. Klavyede sol ok tuşu Doğru, sağ ok tuşu Yanlış demektir. Doğru ve yanlış cevaplarınız ile net puanınız anlık olarak sayılır. Doğru Rengi Bul. Ekranda bir renk adı belirir, ama yazının rengi her zaman o renk olmayabilir. Kelimenin yazıldığı renk, kelimenin anlamıyla aynıysa Doğru'ya, farklıysa Yanlış'a basın. Örneğin kırmızı kelimesi mavi yazılmışsa cevap Yanlış'tır. Süre dolmadan cevap vermeye çalışın. Doğru Kelimeyi Bil. Ekranda birkaç kelime yan yana belirir. Kelimelerin hepsi aynıysa Doğru'ya, aralarında farklı olan varsa Yanlış'a basın. Zorluk arttıkça kelime sayısı da artar. Bu egzersiz kelimeleri tek bakışta tanımanızı sağlar. Doğru Sayıyı Bul. Ekrana iki farklı harf dağınık şekilde yerleşir. Aşağıda hangi harfi sayacağınız yazar. O harften kaç tane olduğunu süre bitmeden sayın, sayıyı kutuya yazın ve Doğrula butonuna basın. Hızlı ama dikkatli olun: amaç hem hızlı hem doğru cevap vermektir. Net puanınızı her gün biraz daha yükseltmeye çalışın!"
```

### Kelime Egzersizleri

```text
Create a 1:23 educational explainer video titled "Kelime Egzersizleri" for a Turkish speed-reading course.
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Scenes (in order):
1. (0–8s) A dark word-shaped bar flashes in the centre of a white screen for a split second and disappears, then another one flashes, like a camera shutter.
2. (8–14s) The student looks at the laptop; quick flashes of word-shaped bars appear on screen and a light bulb icon glows beside the student.
3. (14–22s) A settings panel with three controls: a speed slider, a counter going from one to three and a text-size control making a sample bar larger.
4. (22–28s) The speed slider moves step by step toward fast while the number of flashed bars grows from one to three.
5. (28–33s) Word-shaped bars flash one after another exactly in the centre of the screen, appearing and disappearing in a steady rhythm.
6. (33–41s) A stylised eye stays fixed on the centre; the flashes get shorter and faster while a small speed gauge needle rises.
7. (41–49s) Word-shaped bars flash at random spots across the screen, top-left, bottom-right, centre; a stylised eye jumps quickly to each one.
8. (49–55s) Faint horizontal lines like a page of text; the eye jumps precisely from one point on a line to the next, leaving small orange markers.
9. (55–63s) A word-shaped bar flashes briefly, then a clean answer card with an empty input box and a blinking cursor slides up.
10. (63–69s) The answer box fills in, then a result card appears with a circular percentage ring filling in green and a speed gauge.
11. (69–75s) A smooth line chart on a white card rises gently from left to right in orange over several days.
12. (75–83s) The student practises briefly at the laptop each day (quick day-to-day transitions), then raises a fist happily.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute):
"Kelime egzersizleri takistoskop yöntemiyle çalışır. Kelime veya kelime grupları ekranda çok kısa bir süre görünür ve kaybolur. Böylece gözünüz kelimeleri tek tek hecelemeden, bir bakışta tanımayı öğrenir. Ayarlar panelinden kelimelerin ekranda kalma süresini, aynı anda kaç kelime gösterileceğini ve yazı boyutunu seçebilirsiniz. Kolay bir ayarla başlayın, başarılı oldukça süreyi kısaltın ve kelime sayısını artırın. Hızlı Görme. Kelimeler ekranın ortasında art arda belirip kaybolur. Gözünüzü merkezde tutun ve her kelimeyi göründüğü anda okumaya çalışın. Süre kısaldıkça görme hızınız artar. Göz Çevikliğini Artırma. Bu kez kelimeler ekranın farklı yerlerinde belirir. Gözünüzle kelimeyi hızla yakalayın ve okuyun. Bu egzersiz gözünüzün satır üzerinde hızlı ve isabetli hareket etmesini sağlar. Seviyenizi Yükseltin. Kelime kısa bir süre gösterilir, ardından gördüğünüz kelime ne idi diye sorulur. Gördüğünüz kelimeyi yazın. Test sonunda doğru oranınızı ve görme hızınızı görürsünüz. Sonuçlarınız kaydedilir. Gelişim Durumunuz sayfasından zaman içindeki ilerlemenizi takip edebilirsiniz. Her gün birkaç dakika bile çalışmak gözünüzün kelimeleri tanıma hızını belirgin şekilde artırır. Haydi, başlayalım!"
```

### Metin Egzersizleri

```text
Create a 1:27 educational explainer video titled "Metin Egzersizleri" for a Turkish speed-reading course.
Style: clean modern 2D flat motion-graphics explainer, white and light blue (#D6E4F0) background, deep navy (#0B2545, #1D4E89) shapes, orange (#FF7A00) accents, soft lighting, smooth calm camera, 16:9, no readable text, letters or numbers on screen, no logos, no watermarks.
Character: a friendly young Turkish student with short dark hair and a navy hoodie, sitting at a white desk with a laptop (same person in every shot).
Scenes (in order):
1. (0–5s) The student reads a document on the laptop; the page is shown as neat grey lines of text.
2. (5–13s) A page of grey text lines; instead of single dots moving word by word, wide blue blocks covering two or three words glide smoothly along each line.
3. (13–21s) A settings panel slides in: a dropdown opens and closes, a text-size control enlarges sample lines, a speed slider moves and a counter shows three.
4. (21–26s) The blue highlight block on a text line widens from two words to three, then four.
5. (26–32s) A full page of grey text lines stays visible; a navy-blue highlight block moves steadily along the lines from left to right, line by line.
6. (32–38s) A stylised eye follows the moving blue block in rhythm, each block taking one quick glance.
7. (38–43s) A page of grey text lines with a navy-blue highlight block moving along; every part behind the block disappears, leaving empty white space.
8. (43–49s) An arrow tries to point backwards to the empty space but fades away; a forward arrow glows orange as the block moves on.
9. (49–54s) A small orange trophy or star appears above a forward-moving reading block.
10. (54–60s) A plain white screen where only a single navy-blue block of text is visible, jumping forward along invisible lines; everything else is hidden.
11. (60–65s) Soft focus rings close in around the single blue block while the rest of the screen stays calm and empty.
12. (65–71s) A page of very faint grey text lines; one group of two or three words at a time becomes dark and sharp as it moves along the lines.
13. (71–79s) The dark word group flows naturally along the faded lines; a speed gauge and a light bulb icon rise together beside the page.
14. (79–87s) The student finishes reading with a smile; a speed gauge beside them moves up step by step and a small check mark appears.
Voiceover (Turkish, warm calm female teacher voice, clear pronunciation, about 140 words per minute):
"Metin egzersizleri, öğrendiklerinizi gerçek bir metin üzerinde uygular. Amaç kelimeleri tek tek değil, gruplar halinde okumak ve gözünüzün metin üzerinde akıcı şekilde ilerlemesini sağlamaktır. Önce ayarlar panelinden bir kategori ve makale seçin. Ardından yazı boyutunu, okuma hızını ve aynı anda vurgulanacak kelime sayısını belirleyin. İki üç kelimelik bloklarla başlayıp zamanla artırabilirsiniz. Silinmeden Blok Okuma. Metnin tamamı ekranda kalır, okunacak kelime grubu mavi renkle vurgulanır. Gözünüzü vurgunun hızına uydurun ve her bloğu tek bakışta okuyun. Silinerek Blok Okuma. Bu kez okuduğunuz kısımlar ekrandan silinir. Geri dönüp tekrar okuma imkânı olmadığı için gözünüz yalnızca ileriye bakmayı öğrenir. Bu, hızlı okumanın en önemli alışkanlıklarından biridir. Odaklı Blok Okuma. Ekranda sadece okumanız gereken blok görünür, metnin geri kalanı gizlenir. Dikkatinizi dağıtan hiçbir şey olmadan tamamen o bloğa odaklanın. Grup Okuma. Metnin tamamı soluk görünür, okunan kelime grubu ise belirginleşir. Bu, normal okumaya en yakın egzersizdir. Kelimeleri anlam grupları halinde okuyarak hem hızınızı hem de anladığınızı artırırsınız. Hızınızı adım adım artırın ve okuduğunuzu anlamayı unutmayın. Gelişiminizi Okuma Hızı Testi ile ölçebilirsiniz. Başarılar!"
```
