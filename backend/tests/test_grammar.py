import pytest
from grammar_logic import generate_parse_trees

def test_unambiguous_grammar():
    grammar = "S -> 'a'"
    string = "a"
    result = generate_parse_trees(grammar, string)
    assert result['status'] == 'Unambiguous'
    assert len(result['trees']) == 1

def test_ambiguous_grammar():
    grammar = "S -> S '+' S | 'a'"
    string = "a + a + a"
    result = generate_parse_trees(grammar, string)
    # S -> S + S -> a + S -> a + a + a
    # S -> S + S -> S + a -> a + a + a
    assert result['status'] == 'Ambiguous'
    assert len(result['trees']) >= 2

def test_invalid_grammar():
    grammar = "S -> A" # A is undefined
    string = "a"
    try:
        generate_parse_trees(grammar, string)
    except Exception as e:
        assert "Grammar" in str(e) or "Error" in str(e)

def test_unrecognized_string():
    grammar = "S -> 'a'"
    string = "b"
    result = generate_parse_trees(grammar, string)
    assert result['status'] == 'Not Recognized'
    assert len(result['trees']) == 0
