use qf_app_lib::handlers::base::clamp_close_quantity;

// Issue #140: bought 2 against a quantity-1 order must not underflow.
#[test]
fn clamps_close_quantity_to_order_quantity() {
    assert_eq!(clamp_close_quantity(1, 2), 1);
    assert_eq!(clamp_close_quantity(5, 2), 2);
    assert_eq!(clamp_close_quantity(5, 0), 0);
    assert_eq!(clamp_close_quantity(0, 3), 0);
    assert_eq!(clamp_close_quantity(3, -1), 0);
}
