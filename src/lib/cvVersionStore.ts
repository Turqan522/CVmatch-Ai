export type CVVersion={id:string;name:string;cv:string;createdAt:string};
export const versionStorageKey=(id:string)=>'cvmatch_cv_versions_v1_'+id;
export function loadVersions(id:string):CVVersion[]{
 try{const list:unknown=JSON.parse(localStorage.getItem(versionStorageKey(id))||'[]');
 return Array.isArray(list)?list.filter((v):v is CVVersion=>!!v&&typeof v.id==='string'&&typeof v.name==='string'&&typeof v.cv==='string'&&typeof v.createdAt==='string').slice(0,20):[];
 }catch{return []}
}
export function storeVersion(id:string,cv:string,name:string):CVVersion{
 const previous=loadVersions(id);
 const text=cv.trim();if(text.length<30)throw Error('Saxlamaq üçün CV mətni əlavə edin.');
 const version={id:crypto.randomUUID(),name:name.trim().slice(0,80)||'CV · '+new Date().toLocaleDateString('az-AZ'),cv:text,createdAt:new Date().toISOString()};
 if(previous.length>=20)throw Error('20 CV versiyası limiti dolub. Əvvəlki versiyalardan birini seçib silin.');
 localStorage.setItem(versionStorageKey(id),JSON.stringify([version,...previous]));
 return version;
}
