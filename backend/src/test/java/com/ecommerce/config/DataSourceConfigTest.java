package com.ecommerce.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.zaxxer.hikari.HikariDataSource;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class DataSourceConfigTest {

    @Autowired
    private DataSource dataSource;

    @Test
    void configuresPostgreSqlHikariDataSource() {
        assertThat(dataSource).isInstanceOf(HikariDataSource.class);

        HikariDataSource hikariDataSource = (HikariDataSource) dataSource;

        assertThat(hikariDataSource.getJdbcUrl())
                .startsWith("jdbc:postgresql://")
                .contains("ecommerce_app_test");
        assertThat(hikariDataSource.getDriverClassName())
                .isEqualTo("org.postgresql.Driver");
        assertThat(hikariDataSource.getMaximumPoolSize()).isEqualTo(2);
    }
}
