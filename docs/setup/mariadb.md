# Setting up MariaDB

To setup mariadb we've added the official MariaDB repo to our package manager using:

```bash
curl -sS https://downloads.mariadb.com/MariaDB/mariadb_repo_setup | sudo bash
```

After that we've installed the server and client software using the package manager

```bash
sudo apt-get install mariadb-server mariadb-client
```