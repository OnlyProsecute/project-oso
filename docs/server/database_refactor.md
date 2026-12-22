# Database Refactor

This document will explain why the database had to be refactored, what the benefits of the refactor was and explain the new database.

## Why?

The database had to be refactored for several reasons:

- **Normalization**: The single table sensor data in the legacy schema caused redundancy and integrity problems. Normalization is a process used to organize a database into tables and columns to minimize redundancy and dependency. The main aim of normalization is to add, delete, or modify a field that can be made in a single table, preventing data duplication. In the new schema, data is partitioned across multiple tables, improving clarity and efficiency, and reducing redundancy and integrity issues.
- **Flexibility**: The new schema provides greater flexibility. Unlike the previous schema, there's no need to modify the database structure to accommodate a new sensor.
- **Scalability**: The previous database design permitted null values, which could inflate storage requirements as data volume grows. The refactored schema does not store null values, potentially improving storage efficiency. It's also likely to offer better performance for certain queries.

This was also beneficial to the user. Data will be more reliable, due to the improved data integrity. They will also get their data faster, since the queries are more efficient.
But the biggest thing is probably the ability to add any type of sensor.

This does make the database more complex. The old schema was a lot simpler. However, the ability to get specific data from it was a lot harder. The new schema allows for all kinds of complex queries that can extract interesting insights. So, while the complexity of individual queries might increase, the overall ability to extract meaningful insights from the data is greatly improved.

## Explaining the new database

Here we will explain the new database `oso_data`. It includes the creation of four tables: `sensorhub`, `location`, `data_frame`, and `sensor_data`.

The `sensorhub` table stores information about sensor hubs, including their unique identifier (`id`), location (`location`) and MAC address (`mac`).

The `location` table stores information about locations, including their unique identifier (`id`) and name (`name`).

The `data_frame` table represents a data frame captured by a sensor hub at a specific location and time. It includes the `id` of the data frame, the `sensorhub_id` referencing the sensor hub that captured the data frame, the `location_id` referencing the location where the data frame was captured, and the `read_time` indicating the timestamp of the data frame.

The `sensor_data` table stores the sensor readings captured within each data frame. It includes the `frame_id` referencing the data frame, the `sensor_id` indicating the sensor identifier, and the `sensor_value` representing the value of the sensor reading.

Here's an ERD.

```mermaid
erDiagram
    sensorhub ||--o{ data_frame : "sensorhub_id"
    sensorhub ||--|| location : "id"    
    data_frame ||--o{ sensor_data : "id"
    data_frame }o--|| location : "location_id"
    
    sensorhub {
        int id
        binary(6) mac
        datetime last_startup
        int location_id
    }
    data_frame {
        int id
        tinyint(4) sensorhub_id
        int location_id
        datetime read_time
    }
    sensor_data {
        int frame_id
        int type
        int value
    }
    location {
        int id
        char(5) name
    }
```

The same schema as a diagram:

![Database schema diagram](../assets/MariaDB.svg)

## The SQL

This command creates a new database schema named ``oso_data`` if it doesn't already exist. The default character set is set to utf8, which supports a wide range of characters.

```sql
CREATE SCHEMA IF NOT EXISTS `oso_data` DEFAULT CHARACTER SET utf8 ;

```

This command sets ``oso_data`` as the default database for subsequent SQL commands.

```sql
USE `oso_data` ;
```

This command creates a new table named `sensorhub` with three columns: `id`, `mac`, and `last_startup`. The `id` column is the primary key and is auto-incremented. The `mac` column is unique, meaning it must contain a unique value for each row.

```sql
CREATE TABLE `sensorhub` (
  `id` TINYINT NOT NULL AUTO_INCREMENT,
  `mac` BINARY(6) NOT NULL,
  `last_startup` DATETIME DEFAULT NULL,
  `location` INT NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `mac_UNIQUE` (`mac`),
  CONSTRAINT `fk_location_sensorhub` FOREIGN KEY (`location`) REFERENCES `location` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;
```

This command creates a new table named `location` with two columns: `id` and `name`. The `id` column is the primary key and is auto-incremented.

```sql
CREATE TABLE `location` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` CHAR(5) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;
```

This command creates a new table named `data_frame` with four columns: `id`, `sensorhub_id`, `location_id`, and `read_time`. The `id` column is the primary key and is auto-incremented. The `sensorhub_id` and `location_id` columns are foreign keys that reference the `id` columns in the `sensorhub` and `location` tables, respectively.

```sql
CREATE TABLE `data_frame` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `sensorhub_id` TINYINT NOT NULL,
  `location_id` INT NOT NULL,
  `read_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY `location` (`location_id`),
  KEY `sensor_id` (`sensorhub_id`),
  CONSTRAINT `fk_location_id` FOREIGN KEY (`location_id`) REFERENCES `location` (`id`),
  CONSTRAINT `fk_sensorhub_id` FOREIGN KEY (`sensorhub_id`) REFERENCES `sensorhub` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;
```

This command creates a new table named `sensor_data` with three columns: `frame_id`, `sensor_id`, and `sensor_value`. The `frame_id` and `sensor_id` columns together form the primary key. The `frame_id` column is a foreign key that references the `id` column in the `data_frame` table.

```sql
CREATE TABLE `sensor_data` (
  `frame_id` INT NOT NULL,
  `sensor_id` TINYINT NOT NULL,
  `sensor_value` FLOAT NOT NULL,
  PRIMARY KEY (`frame_id`, `sensor_id`),
  CONSTRAINT `fk_sensor_data_measurement_point1` FOREIGN KEY (`frame_id`) REFERENCES `data_frame` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

```

Examples of complex queries:

1. **Join all tables to get a complete view of the data:**

    This query joins all the tables together to provide a complete view of the data. It selects the `id` from the `data_frame` table, the `mac` address from the `sensorhub` table, the `name` from the `location` table, the `read_time` from the `data_frame` table, and the `sensor_id` and `sensor_value` from the `sensor_data` table.

    ```sql
    SELECT df.id, sh.mac, l.name, df.read_time, sd.sensor_id, sd.sensor_value
    FROM data_frame df
    JOIN sensorhub sh ON df.sensorhub_id = sh.id
    JOIN location l ON df.location_id = l.id
    JOIN sensor_data sd ON df.id = sd.frame_id;
    ```

2. **Get the latest reading from each sensorhub:**

    This query retrieves the most recent reading from each sensor hub. It does this by joining the `sensorhub`, `data_frame`, and `sensor_data` tables, and then using a subquery to find the maximum `read_time` for each sensor hub.

    ```sql
    SELECT sh.mac, df.read_time, sd.sensor_id, sd.sensor_value
    FROM sensorhub sh
    JOIN data_frame df ON sh.id = df.sensorhub_id
    JOIN sensor_data sd ON df.id = sd.frame_id
    WHERE df.read_time = (
      SELECT MAX(df2.read_time)
      FROM data_frame df2
      WHERE df2.sensorhub_id = sh.id
    );
    ```

3. **Get the average sensor value for each location over a certain time period:**

    This query calculates the average sensor value for each location over a specified time period. It joins the `location`, `data_frame`, and `sensor_data` tables, and then filters the results to include only data frames that were read within the specified time period. It then groups the results by location name and calculates the average sensor value for each group.

    ```sql
    SELECT l.name, AVG(sd.sensor_value)
    FROM location l
    JOIN data_frame df ON l.id = df.location_id
    JOIN sensor_data sd ON df.id = sd.frame_id
    WHERE df.read_time BETWEEN '2022-01-01 00:00:00' AND '2022-12-31 23:59:59'
    GROUP BY l.name;
    ```

    This uses a placeholder, use your own time period.

4. **Get the count of readings from each sensorhub:**

    This query counts the number of readings from each sensor hub. It does this by joining the `sensorhub` and `data_frame` tables, and then grouping the results by the `mac` address of the sensor hub. It then counts the number of data frames (readings) for each group.

    ```sql
    SELECT sh.mac, COUNT(df.id) as readings_count
    FROM sensorhub sh
    JOIN data_frame df ON sh.id = df.sensorhub_id
    GROUP BY sh.mac;
    ```
