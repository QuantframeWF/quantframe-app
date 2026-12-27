use chrono::{DateTime, Utc};

use crate::log_parser::*;

/* =======================
    HELPER METHODS
======================= */
pub fn to_date(text: &str) -> DateTime<Utc> {
    match text.parse::<DateTime<Utc>>() {
        Ok(dt) => dt,
        Err(e) => {
            println!("Failed to parse date line '{}': {}", text, e);
            Utc::now()
        }
    }
}
/* =======================
    TRADE METHODS
======================= */
pub fn apply_item_info(trade: &mut PlayerTrade) {
    let tags = trade
        .offered_items
        .iter()
        .chain(trade.received_items.iter())
        .flat_map(|item| item.properties.get_property_value("tags", vec![]))
        .collect::<Vec<String>>();
    trade.properties.set_property_value("tags", tags);
    let names = trade
        .offered_items
        .iter()
        .chain(trade.received_items.iter())
        .map(|item| {
            item.properties
                .get_property_value("item_name", String::new())
        })
        .collect::<Vec<String>>();
    trade.properties.set_property_value("names", names);
}
/* =======================
    LOGIN METHODS
======================= */

/* =======================
   PURCHASE METHODS
======================= */

/* =======================
    TRANSACTION METHODS
======================= */

/* =======================
    HELPER METHODS
======================= */

/// Splits `total` platinum across items in proportion to `weights` (price x quantity), with
/// the largest remainder method so every share is whole and they add up to exactly `total`.
/// An item without a usable weight is valued at the average of the others; when nothing has
/// a weight, the platinum is shared equally.
pub fn split_platinum(total: i64, weights: &[f64]) -> Vec<i64> {
    let n = weights.len();
    if n == 0 {
        return vec![];
    }
    if total <= 0 {
        return vec![0; n];
    }
    let usable = |w: &f64| w.is_finite() && *w > 0.0;
    let known: Vec<f64> = weights.iter().copied().filter(usable).collect();
    let fill = if known.is_empty() {
        1.0
    } else {
        known.iter().sum::<f64>() / known.len() as f64
    };
    let weights: Vec<f64> = weights
        .iter()
        .map(|w| if usable(w) { *w } else { fill })
        .collect();
    let sum: f64 = weights.iter().sum();
    let exact: Vec<f64> = weights.iter().map(|w| total as f64 * w / sum).collect();
    let mut shares: Vec<i64> = exact.iter().map(|x| x.floor() as i64).collect();
    let left = (total - shares.iter().sum::<i64>()).max(0) as usize;
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| {
        let fa = exact[a] - exact[a].floor();
        let fb = exact[b] - exact[b].floor();
        fb.partial_cmp(&fa)
            .unwrap_or(std::cmp::Ordering::Equal)
            .then(a.cmp(&b))
    });
    for &i in order.iter().take(left) {
        shares[i] += 1;
    }
    shares
}

#[cfg(test)]
mod tests {
    use super::split_platinum;

    #[test]
    fn split_platinum_follows_the_weights() {
        assert_eq!(split_platinum(45, &[20.0, 15.0, 10.0]), vec![20, 15, 10]);
        assert_eq!(split_platinum(90, &[20.0, 15.0, 10.0]), vec![40, 30, 20]);
    }

    #[test]
    fn split_platinum_adds_up_exactly() {
        let shares = split_platinum(10, &[1.0, 1.0, 1.0]);
        assert_eq!(shares.iter().sum::<i64>(), 10);
        assert_eq!(shares, vec![4, 3, 3]);
        assert_eq!(split_platinum(1, &[3.0, 1.0]), vec![1, 0]);
        let shares = split_platinum(101, &[7.0, 13.0, 29.0, 3.0]);
        assert_eq!(shares.iter().sum::<i64>(), 101);
    }

    #[test]
    fn split_platinum_values_an_unpriced_item_at_the_others_average() {
        assert_eq!(split_platinum(30, &[10.0, 0.0, 20.0]), vec![7, 10, 13]);
        assert_eq!(split_platinum(9, &[0.0, 0.0]), vec![5, 4]);
        assert_eq!(split_platinum(10, &[f64::NAN, 5.0]), vec![5, 5]);
    }

    #[test]
    fn split_platinum_handles_empty_and_free_trades() {
        assert_eq!(split_platinum(0, &[5.0]), vec![0]);
        assert_eq!(split_platinum(7, &[]), Vec::<i64>::new());
    }
}
