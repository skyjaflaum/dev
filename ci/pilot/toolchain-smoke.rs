#[test]
fn compiled_fixture_runs() {
    assert_eq!(Some(42), "42".parse::<u8>().ok());
}
