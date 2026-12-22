#[derive(Debug, thiserror::Error)]
pub enum ConnectorError {
    #[error("Payload size is invalid (expected {expected:?}, found {found:?})")]
    PayloadInvalidSize{
        expected: usize,
        found: usize,
    },
    #[error("Unknown topic")]
    UnknownTopic,
    #[error("Failed to insert into database")]
    InsertFailed,
    #[error("Failed to convert slice")]
    InvalidSlice(#[from] std::array::TryFromSliceError),
    #[error("Failed to convert string")]
    InvalidString(#[from] std::string::FromUtf8Error),
    #[error("A database error occurred")]
    DataBase(#[from] mysql_async::Error),
    #[error("A MQTT error occurred")]
    MQTT(#[from] rumqttc::ClientError),
}