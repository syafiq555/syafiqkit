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


if __name__ == "__main__":
    unittest.main()
