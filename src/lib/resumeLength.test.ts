import {describe,it,expect} from 'vitest';
import {buildResumeDraft,originalSummary,parseResume,wordCount} from './resumeLength';
const sample='Aylin Məmmədova\nBakı, Azərbaycan | aylin@example.com\nPeşəkar xülasə: Köhnə xülasə.\nBacarıqlar: Python, SQL\nTəhsil: IT, 2023–2027\nLayihələr: SQL hesabatı.';
describe('resume length',()=>{
 it('replaces summary and avoids duplicate skill lists',()=>{
  const d=buildResumeDraft(sample,'Yeni xülasə.',['SQL','Docker'],'full');
  expect(d.text).not.toContain('Köhnə xülasə');
  expect(d.text.match(/Peşəkar xülasə/gi)).toHaveLength(1);
  expect(d.text).not.toContain('Docker');
  expect(d.text).toContain('Python, SQL');
  expect(d.text).toContain('aylin@example.com');
 });
 it('parses inline headings including Azerbaijani',()=>{expect(originalSummary(sample)).toBe('Köhnə xülasə.');expect(parseResume(sample).groups.some(g=>g.kind==='education')).toBe(true);});
 it('reports omitted sections and preserves full original in full mode',()=>{
  const raw=sample+'\nSertifikatlar\n'+Array.from({length:70},(_,i)=>'Kurs '+i+' - əlavə təlim məlumatları').join('\n');
  const compact=buildResumeDraft(raw,'',[],'compact',['SQL']);
  expect(compact.omitted.join(' ')).toContain('Kurs 69');
  expect(compact.text).toContain('SQL hesabatı');
  expect(compact.text).toContain('Kurs 0');
  expect(wordCount(compact.text)).toBeLessThan(wordCount(raw));
  expect(buildResumeDraft(raw,'',[],'full').text).toContain('Kurs 69');
 });
 it('does not cut unknown unstructured resumes',()=>{const raw='Ad Soyad\n'+Array.from({length:50},(_,i)=>'Məlumat '+i).join('\n');const draft=buildResumeDraft(raw,'',[],'compact');expect(draft.unstructured).toBe(true);expect(draft.text).toContain('Məlumat 49');});
 it('does not remove all core evidence when it cannot fit',()=>{const raw='Ad Soyad\nExperience\n'+Array.from({length:70},(_,i)=>'Employer '+i).join('\n');const draft=buildResumeDraft(raw,'',[],'compact');expect(draft.text).toContain('Employer 69');expect(draft.estimatedLines).toBeGreaterThan(44);});
 it('shortens explicit bullets while preserving role headers and high relevance',()=>{
  const raw='Ad Soyad\nExperience\nData Analyst, Company A (2024–2026)\n'+Array.from({length:55},(_,i)=>'- '+(i===54?'Python project':'Extra task '+i)).join('\n');
  const d=buildResumeDraft(raw,'',[],'compact',['Python']);
  expect(d.text).toContain('Data Analyst, Company A (2024–2026)');
  expect(d.text).toContain('Python project');expect(d.omitted.length).toBeGreaterThan(0);
  expect(d.estimatedLines).toBeLessThanOrEqual(44);
 });
});
