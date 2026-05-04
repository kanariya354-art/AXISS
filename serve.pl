use strict;
use warnings;
use Socket;
use Cwd qw(getcwd);

my $port = 3000;
my $cwd  = getcwd();
# Git Bash returns /c/Users/... - normalize to Windows C:/Users/...
$cwd =~ s{^/([a-zA-Z])/}{$1:/};

my %mime = (
  html  => 'text/html; charset=utf-8',
  css   => 'text/css; charset=utf-8',
  js    => 'application/javascript; charset=utf-8',
  jpg   => 'image/jpeg',
  jpeg  => 'image/jpeg',
  png   => 'image/png',
  gif   => 'image/gif',
  webp  => 'image/webp',
  svg   => 'image/svg+xml',
  ico   => 'image/x-icon',
  woff2 => 'font/woff2',
  woff  => 'font/woff',
);

socket(my $srv, PF_INET, SOCK_STREAM, getprotobyname('tcp')) or die "socket: $!";
setsockopt($srv, SOL_SOCKET, SO_REUSEADDR, 1);
bind($srv, sockaddr_in($port, INADDR_ANY)) or die "bind: $!";
listen($srv, SOMAXCONN);
print "Root : $cwd\n";
print "Serving http://localhost:$port\n";

while (accept(my $conn, $srv)) {
  binmode($conn);

  # Read request headers
  my $req = '';
  while (my $line = <$conn>) {
    $req .= $line;
    last if $line =~ /^\r?\n$/;
  }

  # Parse URL
  my ($url) = ($req =~ /^\w+\s+(\S+)/);
  $url //= '/';
  my ($path) = split(/\?/, $url, 2);
  $path = '/index.html' if $path eq '/';

  # Percent-decode (handles Japanese filenames encoded as UTF-8 bytes)
  $path =~ s/%([0-9A-Fa-f]{2})/chr(hex($1))/ge;
  $path =~ s|\.\.||g;  # prevent path traversal

  # Build filesystem path
  my $file = $cwd . $path;
  $file =~ s|/|\\|g;   # forward → backslash

  my ($ext) = ($file =~ /\.([^.\\]+)$/);
  my $mime  = $mime{lc($ext // '')} // 'application/octet-stream';

  if (-f $file) {
    open(my $fh, '<:raw', $file) or do {
      _respond($conn, 500, 'text/plain', '500 Error');
      close $conn; next;
    };
    local $/;
    my $body = <$fh>;
    close $fh;
    my $len = length($body);
    print $conn "HTTP/1.0 200 OK\r\n"
              . "Content-Type: $mime\r\n"
              . "Content-Length: $len\r\n"
              . "\r\n";
    print $conn $body;
  } else {
    _respond($conn, 404, 'text/plain', "404 Not Found: $path\nRoot: $cwd\nFile: $file");
  }
  close $conn;
}

sub _respond {
  my ($c, $code, $ct, $body) = @_;
  print $c "HTTP/1.0 $code\r\nContent-Type: $ct\r\nContent-Length: " . length($body) . "\r\n\r\n$body";
}
