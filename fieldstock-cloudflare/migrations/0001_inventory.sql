CREATE TABLE staff (
 id TEXT PRIMARY KEY, label TEXT NOT NULL, scope TEXT NOT NULL CHECK(scope IN ('editor','viewer')),
 fingerprint TEXT UNIQUE NOT NULL, active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE records (
 kind TEXT NOT NULL, id INTEGER NOT NULL, body TEXT NOT NULL CHECK(json_valid(body)),
 PRIMARY KEY(kind,id)
);
INSERT INTO records VALUES ('meta',0,'{"company":{"name":"My business"},"seq":0,"rev":0}');
CREATE TABLE changes (
 rev INTEGER PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TRIGGER authorize_change BEFORE INSERT ON changes BEGIN
 SELECT CASE WHEN NEW.actor <> 'owner' AND NOT EXISTS
   (SELECT 1 FROM staff WHERE id=NEW.actor AND active=1 AND scope='editor')
   THEN RAISE(ABORT,'ACCESS_REVOKED') END;
 SELECT CASE WHEN NEW.rev <> 1 + (SELECT json_extract(body,'$.rev') FROM records WHERE kind='meta' AND id=0)
   THEN RAISE(ABORT,'REVISION_CONFLICT') END;
END;
