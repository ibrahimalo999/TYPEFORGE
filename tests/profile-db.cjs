const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs');
// An in-memory SQLite database exercises the real migration, constraints, SQL and Worker.
module.exports=function database(){
  const sqlite=new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys=ON');
  sqlite.exec(fs.readFileSync('drizzle/0000_typeforge.sql','utf8'));
  function prepare(sql){
    const q=sqlite.prepare(sql);
    let values=[];
    return {
      bind(...args){values=args;return this;},
      first(){return q.get(...values)||null;},
      all(){return {results:q.all(...values)};},
      run(){return {meta:q.run(...values)};},
      batch(){return q.columns().length?this.all():this.run();}
    };
  }
  function batch(stmts){
    sqlite.exec('BEGIN');
    try{const results=stmts.map(s=>s.batch());sqlite.exec('COMMIT');return results;}
    catch(e){sqlite.exec('ROLLBACK');throw e;}
  }
  return {DB:{prepare,batch},sqlite};
};
