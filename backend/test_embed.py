from src.utils.embedding_utils import upsert_chunk, query_closest_chunk


TEST_STRINGS = [
  "apple",
  "banana",
  "cherry",
  "date",
  "elderberry",
  "elephant",
  "chair", 
  "table",
  "grape",
]

TEST_QUERY= "fruit"

# upsert_chunk(texts=TEST_STRINGS)

response = query_closest_chunk(query=TEST_QUERY, k=3)

print(f"response: {response}")


