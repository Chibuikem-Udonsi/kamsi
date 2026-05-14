CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY,
    url TEXT,
    platform TEXT,
    title TEXT,
    description TEXT,
    thumbnail TEXT,
    saved_at TEXT,
    technique TEXT,
    vibe TEXT,
    software TEXT,
    parent_topic TEXT,
    sub_topic TEXT,
    tags TEXT
);

CREATE TABLE IF NOT EXISTS edges (
    source_id TEXT,
    target_id TEXT,
    PRIMARY KEY (source_id, target_id),
    FOREIGN KEY(source_id) REFERENCES nodes(id),
    FOREIGN KEY(target_id) REFERENCES nodes(id)
);
