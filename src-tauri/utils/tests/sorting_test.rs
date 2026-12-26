use utils::*;

#[test]
fn test_sort_data_asc() {
    let mut data = vec!["apple", "banana", "cherry"];
    let sort_query = SortQueryDto {
        sort_by: "name".to_string(),
        sort_direction: SortDirection::Asc,
    };
    sort_data(
        &mut data,
        sort_query.sort_by.clone(),
        sort_query.sort_direction.clone(),
    );
    assert_eq!(data, vec!["apple", "banana", "cherry"]);
}

#[test]
fn test_sort_data_desc() {
    let mut data = vec!["apple", "banana", "cherry"];
    let sort_query = SortQueryDto {
        sort_by: "name".to_string(),
        sort_direction: SortDirection::Desc,
    };
    sort_data(
        &mut data,
        sort_query.sort_by.clone(),
        sort_query.sort_direction.clone(),
    );
    assert_eq!(data, vec!["cherry", "banana", "apple"]);
}
