import importlib.util
import os
import unittest

spec = importlib.util.spec_from_file_location("ocr_to_md", os.path.join(os.path.dirname(__file__), "ocr_to_md.py"))
ocr_to_md = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ocr_to_md)

CLEAN = (
    "Pemandu hendaklah memberi isyarat sebelum membelok ke kanan atau ke kiri. "
    "Jarak selamat dengan kenderaan di hadapan mestilah dijaga pada setiap masa. "
    "Kelajuan perlu dikurangkan apabila hujan lebat atau jalan licin. "
    "Tali pinggang keledar wajib dipakai oleh semua penumpang kenderaan."
)

SCRAMBLED = (
    "Q$,4$%-;1'% K8' @$,'-8,'% 2$23-3%& ;F! $Q$(82 +'%& Q$,4$2'4 '1'%\n"
    "/$%-;'/' 2$2'/-;1'% $($2$%! -;%7'1'% @$2'%78'% ;';-8 @3/;/;_ 1$('U8'%\n"
    "&$',_ @$2$\\8-'% /$%-;'/' /$/8';_ /$('2'-"
)

MIXED = CLEAN + "\n" + SCRAMBLED


class GarbledTextLayer(unittest.TestCase):
    def test_clean_prose_keeps_its_text_layer(self):
        self.assertFalse(ocr_to_md.garbled_text_layer(CLEAN))

    def test_glyph_substituted_text_is_garbled(self):
        self.assertTrue(ocr_to_md.garbled_text_layer(SCRAMBLED))

    def test_page_with_a_scrambled_block_is_garbled(self):
        self.assertTrue(ocr_to_md.garbled_text_layer(MIXED))

    def test_short_text_is_not_judged(self):
        self.assertFalse(ocr_to_md.garbled_text_layer("$%;' !{}"))

    def test_numbers_and_percentages_do_not_count_as_symbols(self):
        self.assertFalse(ocr_to_md.garbled_text_layer(CLEAN + " Jumlah 50% 12.5 (a) 3-4 KPP01 B2 T/K"))


ORDINARY_PAGES = {
    "currency and quarters": "The company reported revenue of $1,200,000 in Q1 and $1,500,000 in Q2, with costs of $300,000 and $450,000; net income reached $900,000 and $1,050,000 respectively over the year",
    "prices and percent": "Cost $5 per unit, plus tax of 6%; shipping is free over $50 and otherwise costs $8 per box for every order placed this month by any customer",
    "standalone ampersands": "Tom & Jerry = friends and Ali & Abu = brothers while Q & A = session plus R & D = lab; all of them meet every week at the office",
    "pipe table": "Name | Dept | Role\n" + "\n".join("Ali | Ops | Lead" for _ in range(6)),
    "handles and hashtags": "Follow @azlandrive on Instagram and @mamatsu on TikTok for #drivingtips every week and share with friends who want a licence soon",
    "code and shell": 'Run these steps in the shell and then in Python for the test\n$ git commit -m "fix" && git push\ndef f(x): return x**2 % 3\na = {1: 2}; b = a and c\n$ git commit -m "fix" && git push',
    "urls and emails": "See https://example.com/a?b=1&c=2 and mailto:foo_bar@example.com or http://x.test/p_q?x=1&y=2 for details on the form",
    "spreadsheet export": "Month Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec\n" + "\n".join(f"Item{i} 12 15 18 21 24 27 30 33 36 39 42 45" for i in range(1, 11)),
    "code list": " ".join(["B101 B102 B103 B104 KPP01 KPP02 JPJ"] * 4),
    "curly-quoted Malay": "“Pelajar” mesti hadir “awal” dan “bawa” “kad” pengenalan “asal” ke “kelas” setiap “hari” untuk “ujian”",
    "snake_case identifiers": " ".join(f"field_{i}_name" for i in range(1, 26)),
}


class OrdinaryPagesKeepTheirTextLayer(unittest.TestCase):
    def test_ordinary_pages_are_not_garbled(self):
        for name, page in ORDINARY_PAGES.items():
            with self.subTest(name):
                self.assertFalse(ocr_to_md.garbled_text_layer(page))

    def test_symbols_inside_tokens_still_flag_scrambled_text_among_ordinary_prose(self):
        self.assertTrue(ocr_to_md.garbled_text_layer(ORDINARY_PAGES["urls and emails"] + "\n" + SCRAMBLED))


if __name__ == "__main__":
    unittest.main()
