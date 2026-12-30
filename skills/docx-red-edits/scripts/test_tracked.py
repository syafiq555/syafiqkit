"""Run: python3 test_tracked.py"""
import os
import sys
import tempfile
import unittest
import zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tracked
from tracked import Doc, check, read

def RPR(run):
    return tracked.RPR.search(run).group()


BOLD = '<w:rPr><w:b/><w:sz w:val="20"/></w:rPr>'


def p(*runs, ppr=''):
    return f'<w:p>{ppr}' + ''.join(f'<w:r>{rpr}<w:t xml:space="preserve">{text}</w:t></w:r>' for rpr, text in runs) + '</w:p>'


def cell(text):
    return f'<w:tc><w:tcPr/>{p(("", text)) if text else "<w:p/>"}</w:tc>'


BODY = (
    p((BOLD, 'Scope of work'))
    + p((BOLD, 'Purpose: '), ('', 'show the results to staff &amp; managers without any manual copying of files each day.'))
    + p(('', 'First bullet'), ppr='<w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="3"/></w:numPr></w:pPr>')
    + '<w:tbl><w:tblPr/><w:tr w:rsidR="1"><w:trPr><w:cantSplit/></w:trPr>' + cell('A1') + cell('About A') + '</w:tr>'
    + '<w:tr>' + cell('B1') + cell('About B') + '</w:tr></w:tbl>'
    + '<w:p><w:r><w:t>Tabbed</w:t><w:tab/><w:t>line</w:t></w:r></w:p>'
    + p(('', 'Closing line'))
)
PARTS = {
    'word/document.xml': f'<w:document xmlns:w="{tracked.NS}"><w:body>{BODY}</w:body></w:document>',
    'word/_rels/document.xml.rels': '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>',
    '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"></Types>',
}


class Tracked(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)
        self.src, self.out = self.at('src.docx'), self.at('out.docx')
        self.make(PARTS)
        self.doc = Doc(self.src, 'Test Author')

    def at(self, name):
        return os.path.join(self.dir.name, name)

    def make(self, parts):
        with zipfile.ZipFile(self.src, 'w') as z:
            for name, data in parts.items():
                z.writestr(name, data)

    def accepted(self):
        self.doc.save(self.out)
        self.assertEqual(check(self.src, self.out), [])
        return [tracked.text_of(x) for x in tracked.PARA.findall(tracked.settle(read(self.out), 'ins', 'del'))]

    def test_every_edit_can_be_rejected_and_accepted(self):
        d = self.doc
        d.swap(d.one('Purpose'), 'staff & managers', 'staff')
        new = d.insert_after(d.one('First bullet'), 'Second <bullet>')
        d.insert_after(new, [('Note: ', 0), ('plain', 1)], like=d.one('Purpose'))
        d.add_row(d.one('A1'), ['A2', 'About A2'])
        d.delete_row(d.one('B1'))
        d.comment(new, 'On a new line')
        closing = d.one('Closing line')
        d.delete(closing)
        d.comment(closing, 'On a removed line')
        text = self.accepted()
        self.assertIn('Purpose: show the results to staff without any manual copying of files each day.', text)
        self.assertEqual(text[2:4], ['First bullet', 'Second <bullet>'])
        self.assertEqual(text[4:9], ['Note: plain', 'A1', 'About A', 'A2', 'About A2'])
        self.assertNotIn('B1', text)
        self.assertNotIn('Closing line', text)

    def test_check_reports_an_untracked_edit(self):
        self.doc.tracking = False
        self.doc.change(self.doc.one('Closing line'), 'Closing words')
        self.doc.save(self.out)
        self.assertEqual(len(check(self.src, self.out)), 1)

    def test_untracked_edits_leave_no_marks(self):
        d = self.doc
        d.tracking = False
        d.insert_after(d.one('First bullet'), 'Second')
        d.delete(d.one('Closing line'))
        d.delete_row(d.one('B1'))
        d.add_row(d.one('A1'), ['A2', 'About A2'])
        d.save(self.out)
        self.assertNotRegex(read(self.out), r'<w:(ins|del) ')
        self.assertIn('Second', read(self.out))
        self.assertNotIn('Closing line', read(self.out))

    def test_an_anchor_survives_inserts_above_it(self):
        d = self.doc
        last = d.one('Closing line')
        d.insert_after(d.one('Scope of work'), 'Early')
        d.change(last, 'Closing words')
        self.assertEqual(self.accepted()[-1], 'Closing words')

    def test_refuses_what_it_would_lose(self):
        with self.assertRaisesRegex(ValueError, 'tab'):
            self.doc.change(self.doc.one('Tabbed'), 'Something')

    def test_refuses_a_second_change_to_the_same_paragraph(self):
        d = self.doc
        d.change(d.one('Closing line'), 'Closing words')
        with self.assertRaisesRegex(ValueError, 'already changed'):
            d.change(d.one('Closing'), 'Third version')

    def test_refuses_ambiguous_text_the_source_path_and_old_tracking(self):
        with self.assertRaises(LookupError):
            self.doc.one('About')
        with self.assertRaises(ValueError):
            self.doc.save(self.src)
        self.make({**PARTS, 'word/document.xml': PARTS['word/document.xml'].replace('<w:body>', '<w:body><w:p><w:ins w:id="1" w:author="X"><w:r><w:t>x</w:t></w:r></w:ins></w:p>')})
        with self.assertRaises(ValueError):
            Doc(self.src, 'Test Author')

    def test_notes_join_the_ones_already_there(self):
        self.make({**PARTS, 'word/comments.xml': f'<w:comments xmlns:w="{tracked.NS}"><w:comment w:id="4" w:author="Owner"><w:p><w:r><w:t>Theirs</w:t></w:r></w:p></w:comment></w:comments>'})
        self.doc = Doc(self.src, 'Test Author')
        self.doc.comment(self.doc.one('Closing line'), 'Mine')
        self.doc.comment(self.doc.one('Scope of work'), 'Mine too')
        self.accepted()
        self.assertEqual(sorted(tracked.re.findall(r'<w:comment [^>]*w:id="(\d+)"', read(self.out, tracked.COMMENTS))), ['4', '5', '6'])
        self.rewrite('Theirs', 'Gone', 'word/comments.xml')
        self.assertIn("the owner's note 'Theirs'", check(self.src, self.out)[0])

    def rewrite(self, old, new, name='word/document.xml'):
        """Change the saved output behind the script's back, as a stray untracked edit would."""
        with zipfile.ZipFile(self.out) as z:
            files = {n: z.read(n).decode() for n in z.namelist()}
        self.assertIn(old, files[name])
        files[name] = files[name].replace(old, new, 1)
        with zipfile.ZipFile(self.out, 'w') as z:
            for n, data in files.items():
                z.writestr(n, data)

    def test_check_sees_changes_outside_the_text(self):
        for old, new in (('<w:tab/>', ''), ('<w:tcPr/>', '<w:tcPr><w:shd w:val="clear" w:fill="FF0000"/></w:tcPr>'), ('<w:cantSplit/>', '')):
            self.doc.save(self.out)
            self.assertEqual(check(self.src, self.out), [])
            self.rewrite(old, new)
            self.assertEqual(len(check(self.src, self.out)), 1, old)
        self.make({**PARTS, 'word/header1.xml': '<w:hdr>Ours</w:hdr>'})
        Doc(self.src, 'Test Author').save(self.out)
        self.rewrite('Ours', 'Theirs', 'word/header1.xml')
        self.assertEqual(check(self.src, self.out), ['word/header1.xml changed'])

    def test_chained_edits_carry_one_mark_each(self):
        d = self.doc
        closing = d.one('Closing line')
        d.delete(closing)
        d.insert_after(d.insert_after(closing, 'One'), 'Two')
        d.add_row(d.add_row(d.one('A1'), ['A2', 'x']), ['A3', 'y'])
        self.assertEqual(self.accepted()[-2:], ['One', 'Two'])
        for block in tracked.re.findall(r'<w:(?:rPr|trPr)>.*?</w:(?:rPr|trPr)>', read(self.out)):
            self.assertLessEqual(len(tracked.re.findall(r'<w:(?:ins|del) ', block)), 1, block)

    def test_a_new_line_takes_the_look_that_is_left(self):
        d = self.doc
        purpose = d.one('Purpose')
        d.swap(purpose, 'Purpose: ', '')
        self.assertNotIn('<w:b/>', d.insert_after(purpose, 'Plain').xml)

    def test_words_that_stay_keep_their_bold(self):
        body = p(('', 'Pay the deposit '), (BOLD, 'RM500'), ('', ' within seven days of signing.'))
        self.make({**PARTS, 'word/document.xml': PARTS['word/document.xml'].replace(p(('', 'Closing line')), body)})
        self.doc = d = Doc(self.src, 'Test Author')
        d.change(d.one('deposit'), 'Pay the fee RM500 before seven days of signing.')
        self.accepted()
        self.assertIn(f'<w:r>{BOLD}<w:t xml:space="preserve">RM500</w:t></w:r>', read(self.out))

    def test_self_closed_settings_and_comments(self):
        xml = PARTS['word/document.xml'].replace('<w:p><w:r><w:rPr><w:b/>', '<w:p><w:pPr/><w:r><w:rPr><w:b/>', 1).replace('<w:trPr><w:cantSplit/></w:trPr>', '<w:trPr/>')
        self.make({**PARTS, 'word/document.xml': xml, 'word/comments.xml': f'<w:comments xmlns:w="{tracked.NS}"/>'})
        self.doc = d = Doc(self.src, 'The "Test" Author')
        d.comment(d.one('Scope of work'), 'Mine')
        d.delete_row(d.one('A1'))
        self.accepted()
        self.assertNotIn('<w:trPr/>', read(self.out))
        self.assertIn('Mine', read(self.out, tracked.COMMENTS))
        self.assertIn('w:author="The &quot;Test&quot; Author"', read(self.out))

    def test_refuses_sections_text_boxes_nested_tables_and_empty_cells(self):
        box = '<w:p><w:r><w:pict><w:txbxContent>' + p(('', 'Boxed')) + '</w:txbxContent></w:pict></w:r></w:p>'
        section = p(('', 'Section end'), ppr='<w:pPr><w:sectPr><w:pgMar w:top="1"/></w:sectPr></w:pPr>')
        nest = '<w:tbl><w:tr><w:tc>' + '<w:tbl><w:tr>' + cell('Inner') + '</w:tr></w:tbl>' + p(('', 'After nest')) + '</w:tc></w:tr></w:tbl>'
        self.make({**PARTS, 'word/document.xml': PARTS['word/document.xml'].replace('</w:body>', box + section + nest + '</w:body>')})
        d = Doc(self.src, 'Test Author')
        for act in (lambda: d.insert_after(d.one('Boxed'), 'x'), lambda: d.delete(d.one('Section end')), lambda: d.delete_row(d.one('After nest'))):
            with self.assertRaises(ValueError):
                act()
        d.tracking = False
        with self.assertRaises(ValueError):
            d.delete(d.one('A1'))

    def test_red_goes_where_word_expects_it(self):
        rpr = '<w:rPr><w:b/><w:noProof/><w:sz w:val="20"/><w14:ligatures w14:val="none"/></w:rPr>'
        run = tracked.coloured(f'<w:r>{rpr}<w:delText>x</w:delText></w:r>', '<w:strike/><w:color w:val="D00000"/>')
        self.assertEqual(tracked.re.findall(r'<(w\w*:\w+)', RPR(run)), ['w:rPr', 'w:b', 'w:strike', 'w:noProof', 'w:color', 'w:sz', 'w14:ligatures'])

    def test_reading_copy_shows_both_sides_and_the_note(self):
        d = self.doc
        d.change(d.one('Closing line'), 'Closing words')
        d.comment(d.one('Closing'), 'Check this')
        d.reading_copy(self.out)
        raw = read(self.out)
        self.assertNotRegex(raw, r'<w:(ins|del|commentR\w+) ')
        for piece in ('line', 'words', '[Note 1: Check this]', '<w:strike/>'):
            self.assertIn(piece, raw)


if __name__ == '__main__':
    unittest.main()
