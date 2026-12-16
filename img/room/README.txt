おへやの住人の画像を置く場所（背景が透明なPNG 1024x1024、または同じ名前の .webp）。
足元を画像の下中央に合わせ、どの段階も同じカメラ・同じ縮尺で書き出す。光は左上から。
ない画像は、アプリが描いた絵で代わりに表示する。

ドラゴン
  dragon_egg.png / dragon_egg_crack.png
  dragon_baby_sit.png  dragon_baby_stretch.png  dragon_baby_lie.png  dragon_baby_sleep.png
  dragon_child_sit.png dragon_child_stretch.png dragon_child_lie.png dragon_child_sleep.png
  dragon_young_sit.png dragon_young_stretch.png dragon_young_lie.png dragon_young_sleep.png
ホワイトタイガー
  tiger_baby_sit.png  tiger_baby_lie.png  tiger_baby_sleep.png
  tiger_child_sit.png tiger_child_lie.png tiger_child_sleep.png
  tiger_young_sit.png tiger_young_lie.png tiger_young_sleep.png

今あるもの（Takuさんの画像を切り抜いたもの）:
  おすわり: dragon_baby/child/young_sit.png, tiger_baby/child/young_sit.png（リュウのわかものは赤い方）
  寝ている姿: dragon_*_sleep.png は3段階とも同じ絵（巣と毛布は外した）、tiger_*_sleep.png も3段階とも同じ絵
同じ段階でほかの姿勢の画像がないときは、寝ている姿以外はおすわり画像で代用します。
大きさは段階ごとにアプリ側で変えています（app.js の rmIK）。

動き（まばたき・しっぽ・腕・羽、寝姿の羽や耳のぴくっ）は anim/ の部品で作っています。
部品は /home/claude/anim の spec.py と build.py で、上のPNGから作り直せます。
同じ名前のPNGを差し替えたら、app.js の RM_ANIM のその行を消すか、部品を作り直して位置を合わせてください
（位置がずれたまま動くと、目や羽がずれて見えます）。

部屋と家具（Takuさんの画像を切り抜いたもの）:
  bg/room.webp     部屋全体の背景（窓ガラスは透明。外の空はアプリが描く）
  bg/outside.webp  窓の外の家並み（空を抜いたもの）
  item/<id>.webp   お買い物の家具（rug, plant, curtain, lamp, clock, table, pic, shelf, desk, bed）とごちそう（pudding, ramen, cake）
  item/trip_<id>.webp  おでかけのはがき（sea, onsen）。白い縁と影はアプリが付ける
  ベッドは下のラグごと切り抜き、背景の布団を隠す位置に置く。時計の針はアプリが今の時刻で描く。
  机（desk）は左右反転ずみで、右の壁ぎわ（扉の前）に置く。机があるとフロアランプは右へ30ずれて机を照らす。

季節の飾り・2匹の絵（Takuさんの画像の背景を抜いたもの）:
  season/<id>.webp  xmas kadomatsu sakura koinobori summer halloween valentine hina tanabata tsukimi setsubun whiteday mothersday
                    時期は app.js の rmSeason（置く場所 corner=左の角／sill=窓台／win=窓ガラス／sky=窓の外の空）。
                    同じ時期に重なったときは、置く場所が違えば両方出す（例：5/3〜5/5 はこいのぼりと母の日）。
  duo/read.webp     ふりかえりを書いた日の「いっしょに日記を読む」姿
  duo/eat.webp      プリンを食べる姿（ごちそうの演出とお部屋）
  duo/santa.webp    12/1〜12/25 の起きている時間の2匹
  mask/wall.png, floor.png  壁・床の色替え用の明るさマスク（白いところだけ色が乗る）

Takuさんの画像から作ったもの（背景を抜いたもの。ないときはアプリが描いた代わりの絵で動く）:
  <dragon|tiger>_sit_<spring|summer|autumn|winter>.webp
                    季節の服を着た座り姿（2匹いっしょの絵を1匹ずつに切り分けたもの）。560×560・背景透明。
                    どの成長段階でも同じ絵を使う。spring 3〜5月、summer 6〜8月、autumn 9〜11月、winter それ以外。
                    12/1〜12/25 はアプリが描くサンタ帽のほうを使う（冬服は 12/26 から）。
                    段階ごとの絵 <dragon|tiger>_<baby|child|young>_sit_<季節>.png を置けば、そちらを先に使う。
  bg/outside_<spring|summer|autumn|winter>.webp
                    季節の窓の外。270×245・空は透明・outside.webp と同じ位置。
  bg/sky_am.webp, sky_eve.webp, sky_night.webp
                    朝・夕方・夜の窓の外（270×245・不透明）。窓の組み合わせ:
                    昼＝季節の景色＋アプリが描く空／朝・夕方＝この空の上に季節の景色／
                    夜・就寝＝sky_night だけ（就寝は少し暗く）／くもり・雨・雪・霧・雷の日＝アプリが描く空。
  dragon_egg.webp   生まれる前のたまご（巣ごと）。560×560。おへやの段階0と、生まれる演出（上半分が割れて飛ぶ）で使う。
                    たまりぐあいが45%を超えるとアプリがひびを描き足す。
  dragon_cheer.webp 締切のお祝いのばんざい（紙ふぶきごと）。800×800。どの段階でも同じ絵。
                    絵に紙ふぶきがあるので、アプリ側の紙ふぶき・星・ハートは出さない。
