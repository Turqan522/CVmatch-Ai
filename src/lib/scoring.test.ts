import { describe,it,expect } from 'vitest';
import { extractSkills,normalizeText,scoreResume } from './scoring';

describe('normalization and skills',()=>{
  it('normalizes spaces and case',()=>expect(normalizeText('  PYTHON   SQL ')).toBe('python sql'));
  it('handles JS synonym',()=>expect(extractSkills('Experienced with JS and React')).toContain('JavaScript'));
  it('does not treat JavaScript as Java',()=>expect(extractSkills('JavaScript')).not.toContain('Java'));
  it('does not match C++ to C#',()=>expect(extractSkills('C++')).not.toContain('C#'));
  it('keeps SQL distinct from NoSQL',()=>expect(extractSkills('NoSQL')).not.toContain('SQL'));
});
describe('scoreResume',()=>{
  it('scores perfect requirements',()=>{const r=scoreResume('Python SQL projects university certified','Python SQL projects university certified');expect(r.score).toBe(100);expect(r.missing).toEqual([])});
  it('shows real missing skills',()=>{const r=scoreResume('Python projects university','Python SQL Docker projects university');expect(r.missing).toEqual(['SQL','Docker']);expect(r.keywordCoverage).toBe(33)});
  it('remains within 0..100',()=>{const r=scoreResume('Unrelated resume','Python Docker SQL');expect(r.score).toBeGreaterThanOrEqual(0);expect(r.score).toBeLessThanOrEqual(100)});
});
describe('requirement evidence',()=>{
 it('weights required skills above preferred and shows both coverage figures',()=>{
  const r=scoreResume('Python\nSQL','Required: Python, Docker. Preferred: SQL');
  expect(r.score).toBe(60);expect(r.coreCoverage).toBe(50);expect(r.preferredCoverage).toBe(100);
  expect(r.evidence.Python).toBe('Python');expect(r.priorities.SQL).toBe('preferred');
 });
 it('does not count learning or explicitly absent skill as established evidence',()=>{
  const r=scoreResume('Python experience; Docker öyrənirəm; no experience with SQL','Python, Docker, SQL');
  expect(r.matched).toEqual(['Python']);expect(r.uncertain).toEqual(expect.arrayContaining(['Docker','SQL']));
 });
 it('does not give free score for generic education and experience mentions',()=>{
  const r=scoreResume('university and project experience','Python and Docker, university degree and experience');
  expect(r.score).toBe(0);
 });
 it('ignores explicit not-required skills and handles AZ synonyms',()=>{
  const r=scoreResume('Verilənlər elmi','Tələblər: Data Science. SQL not required');
  expect(r.matched).toContain('Data Science');expect(r.required).not.toContain('SQL');
 });
});
