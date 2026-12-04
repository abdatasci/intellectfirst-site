#!/usr/bin/env python3
"""IF Lingo · Mandarin Chinese: build the Simplified (zh-CN) and Traditional (zh-TW) course files from one source.

    python3 tools/lingo/build-zh.py            (needs: pip install opencc)

Source: tools/lingo/zh/<level>-*.js (Simplified, the course id 'zh-a1' etc.). Writes app/courses/lingo-zh-<level>.js and
app/courses/lingo-zh-tw-<level>.js. The Traditional version is converted with OpenCC (s2tw: Taiwan standard characters),
then Taiwan usage is applied word by word with its pinyin (哪儿 nǎr → 哪裡 nǎlǐ, 出租车 → 計程車 jìchéngchē …).
"""
import os, re, glob
import opencc

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'tools/lingo/zh')
CC = opencc.OpenCC('s2tw')

# Taiwan usage: (Simplified word, pinyin) → (Taiwan word in Simplified spelling, pinyin). Applied before conversion.
TW_WORDS = [
    ('一点儿', 'yìdiǎnr', '一点', 'yìdiǎn'), ('哪儿', 'nǎr', '哪里', 'nǎlǐ'), ('这儿', 'zhèr', '这里', 'zhèlǐ'), ('那儿', 'nàr', '那里', 'nàlǐ'),
    ('出租车', 'chūzūchē', '计程车', 'jìchéngchē'), ('公共汽车', 'gōnggòng qìchē', '公车', 'gōngchē'), ('信息', 'xìnxī', '讯息', 'xùnxí'),
    ('星期天', 'xīngqītiān', '星期日', 'xīngqīrì'), ('买单', 'mǎidān', '结账', 'jiézhàng'),
]
# Taiwan-only sentences (Simplified source text → replacement), applied before the word list.
TW_TEXT = [
    ('<p>这儿 / 那儿 / 哪儿 are the northern words; you will also hear 这里 / 那里 / 哪里.</p>',
     '<p>In Taiwan people say 这里 / 那里 / 哪里. In Beijing you will also hear 这儿 zhèr / 那儿 nàr / 哪儿 nǎr.</p>'),
    ('<b>星期天</b> (or 星期日) Sunday', '<b>星期日</b> (or 星期天) Sunday'),
    ('<p>Phone numbers are read digit by digit; <b>1 is said yāo</b>: 139 = yāo sān jiǔ.</p>',
     '<p>Phone numbers are read digit by digit. In mainland China <b>1 is said yāo</b>; in Taiwan most people say <b>yī</b>.</p>'),
]

def cap(p): return p[:1].upper() + p[1:]

def to_tw(s):
    for a, b in TW_TEXT: s = s.replace(a, b)
    for sw, sp, tw, tp in TW_WORDS:
        s = s.replace(sw, tw)
        s = re.sub(r'(?<![A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü])' + re.escape(sp) + r'(?![a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü])', tp, s)
        s = re.sub(r'(?<![A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü])' + re.escape(cap(sp)) + r'(?![a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü])', cap(tp), s)
    s = re.sub(r"'zh-(a1|a2|b1|b2)'", r"'zh-tw-\1'", s)
    s = s.replace("lang: 'zh-CN'", "lang: 'zh-TW'")
    s = re.sub(r"title: 'Mandarin Chinese (A1|A2|B1|B2)'", r"title: 'Mandarin Chinese \1 · Traditional'", s)
    s = s.replace('· Simplified characters', '· Traditional characters (Taiwan usage)')
    s = s.replace("title: 'Mandarin Chinese A1 level test'", "title: 'Mandarin Chinese A1 level test (Traditional)'")
    # characters: only the Han text is converted (pinyin and English are untouched by OpenCC)
    return re.sub(r'[㐀-鿿　-〿＀-￯]+', lambda m: CC.convert(m.group(0)), s)

def main():
    levels = sorted({os.path.basename(p).split('-')[0] for p in glob.glob(os.path.join(SRC, '*.js'))})
    for lv in levels:
        parts = sorted(glob.glob(os.path.join(SRC, f'{lv}-[0-9]*.js'))) + [p for p in [os.path.join(SRC, f'{lv}-words.js'), os.path.join(SRC, f'{lv}-extra.js')] if os.path.exists(p)]
        src = '\n'.join(open(p).read() for p in parts)
        head = '/* Built by tools/lingo/build-zh.py from tools/lingo/zh/ — edit the source there. */\n'
        open(os.path.join(ROOT, f'app/courses/lingo-zh-{lv}.js'), 'w').write(head + src)
        open(os.path.join(ROOT, f'app/courses/lingo-zh-tw-{lv}.js'), 'w').write(head + to_tw(src))
        print(lv, len(src), 'chars →', f'lingo-zh-{lv}.js, lingo-zh-tw-{lv}.js')

if __name__ == '__main__':
    main()
