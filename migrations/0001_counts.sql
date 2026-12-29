-- 30분마다 무엇이 몇 번 있었는지만 저장함. 누가 했는지와 적은 내용은 없음
-- slot: 1970년부터 센 30분 단위 번호, people: 그 브라우저에서 처음 한 경우만 센 수
CREATE TABLE counts (
  slot INTEGER NOT NULL,
  name TEXT NOT NULL,
  detail TEXT NOT NULL,
  total INTEGER NOT NULL,
  people INTEGER NOT NULL,
  PRIMARY KEY (slot, name, detail)
) WITHOUT ROWID;
