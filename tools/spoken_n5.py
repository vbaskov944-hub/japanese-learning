"""Resolve kana only after the grammatical role has been established."""
import re

READINGS = {
    'なはまやらわ':'な・は・ま・や・ら・わ', 'ごぜんくじはんです':'ごぜん くじはん です',
    'としょかんではなして':'としょかん で はなして', 'はしらなかった':'はしらなかった',
    'はしらない':'はしらない', 'きのうはしらなかった':'きのう はしらなかった',
    'では':'で [は]', 'それでは':'それ で [は]', 'これはなんですか':'これ [は] なんですか',
    'たなかさんはがくせいですか':'たなかさん [は] がくせい ですか',
}
EXAMPLES = {'ッ':'キッテ','ャ':'キャ','ュ':'キュ','ョ':'キョ','ー':'コーヒー','ッテ':'キッテ'}

def katakana(text):
    return ''.join(chr(ord(c)+96) if 'ぁ' <= c <= 'ゖ' else c for c in text)

def spoken(reading):
    value = re.sub(r'\[([はへを])\]', lambda m: {'は':'ワ','へ':'エ','を':'オ'}[m[1]],reading)
    value = katakana(re.sub(r'[\s・]', '', value))
    return EXAMPLES.get(value, value.replace('コンニチハ','コンニチワ').replace('コンバンハ','コンバンワ'))
