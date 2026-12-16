$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

$manualRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\public\manuals')).Path
$mediaRoot = Join-Path $manualRoot 'media'
New-Item -ItemType Directory -Path $mediaRoot -Force | Out-Null

$manuals = @(
  @{ Code = 'om'; File = 'BruClinic_User_Manual_AfaanOromoo.docx'; Language = 'om' },
  @{ Code = 'am'; File = 'BruClinic_User_Manual_Amharic.docx'; Language = 'am' },
  @{ Code = 'en'; File = 'BruClinic_User_Manual_English.docx'; Language = 'en' }
)

function Read-WordPart($archive, [string]$partName) {
  $entry = $archive.GetEntry($partName)
  if (-not $entry) { return $null }
  $reader = [System.IO.StreamReader]::new($entry.Open())
  try { return $reader.ReadToEnd() } finally { $reader.Dispose() }
}

function New-WordNamespaces([xml]$xml) {
  $manager = [System.Xml.XmlNamespaceManager]::new($xml.NameTable)
  $manager.AddNamespace('w', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main')
  $manager.AddNamespace('r', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')
  $manager.AddNamespace('a', 'http://schemas.openxmlformats.org/drawingml/2006/main')
  $manager.AddNamespace('wp', 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing')
  return ,$manager
}

function Get-RelationshipMap([xml]$relationships) {
  $map = @{}
  if (-not $relationships) { return $map }
  foreach ($relationship in $relationships.DocumentElement.ChildNodes) {
    $map[$relationship.GetAttribute('Id')] = @{
      Target = $relationship.GetAttribute('Target')
      Mode = $relationship.GetAttribute('TargetMode')
      Type = $relationship.GetAttribute('Type')
    }
  }
  return $map
}

function Convert-WordInline($node, $builder, $namespaces, $relationships) {
  if (-not $node) { return }
  switch ($node.LocalName) {
    't' { [void]$builder.Append([System.Net.WebUtility]::HtmlEncode($node.InnerText)); return }
    'tab' { [void]$builder.Append('&emsp;'); return }
    'br' { [void]$builder.Append('<br>'); return }
    'bookmarkStart' {
      $bookmark = $node.SelectSingleNode('@w:name', $namespaces)
      if ($bookmark) { [void]$builder.Append('<span id="' + [System.Net.WebUtility]::HtmlEncode($bookmark.Value) + '"></span>') }
      return
    }
    'r' {
      $runBuilder = [System.Text.StringBuilder]::new()
      foreach ($child in $node.ChildNodes) { if ($child.LocalName -ne 'rPr') { Convert-WordInline $child $runBuilder $namespaces $relationships } }
      $content = $runBuilder.ToString()
      $properties = $node.SelectSingleNode('./w:rPr', $namespaces)
      if ($properties -and $properties.SelectSingleNode('./w:b', $namespaces)) { $content = '<strong>' + $content + '</strong>' }
      if ($properties -and $properties.SelectSingleNode('./w:i', $namespaces)) { $content = '<em>' + $content + '</em>' }
      [void]$builder.Append($content)
      return
    }
    'hyperlink' {
      $linkBuilder = [System.Text.StringBuilder]::new()
      foreach ($child in $node.ChildNodes) { Convert-WordInline $child $linkBuilder $namespaces $relationships }
      $anchor = $node.SelectSingleNode('@w:anchor', $namespaces)
      $relationshipId = $node.SelectSingleNode('@r:id', $namespaces)
      $href = if ($anchor) { '#' + $anchor.Value } elseif ($relationshipId -and $relationships.ContainsKey($relationshipId.Value) -and $relationships[$relationshipId.Value].Mode -eq 'External') { $relationships[$relationshipId.Value].Target } else { '' }
      if ($href -match '^(https?://|mailto:|#)') {
        [void]$builder.Append('<a href="' + [System.Net.WebUtility]::HtmlEncode($href) + '">' + $linkBuilder.ToString() + '</a>')
      } else { [void]$builder.Append($linkBuilder.ToString()) }
      return
    }
    'drawing' {
      $imageRelationship = $node.SelectSingleNode('.//a:blip/@r:embed', $namespaces)
      if ($imageRelationship -and $relationships.ContainsKey($imageRelationship.Value)) {
        $target = $relationships[$imageRelationship.Value].Target
        $imageName = [System.IO.Path]::GetFileName($target)
        $description = $node.SelectSingleNode('.//wp:docPr/@descr', $namespaces)
        $alt = if ($description) { [System.Net.WebUtility]::HtmlEncode($description.Value) } else { '' }
        [void]$builder.Append('<img src="media/' + [System.Net.WebUtility]::HtmlEncode($imageName) + '" alt="' + $alt + '">')
      }
      return
    }
    'pict' {
      $imageRelationship = $node.SelectSingleNode('.//a:blip/@r:embed', $namespaces)
      if ($imageRelationship -and $relationships.ContainsKey($imageRelationship.Value)) {
        $imageName = [System.IO.Path]::GetFileName($relationships[$imageRelationship.Value].Target)
        [void]$builder.Append('<img src="media/' + [System.Net.WebUtility]::HtmlEncode($imageName) + '" alt="">')
      }
      return
    }
  }
  foreach ($child in $node.ChildNodes) { Convert-WordInline $child $builder $namespaces $relationships }
}

function Convert-WordParagraph($paragraph, $namespaces, $relationships) {
  $content = [System.Text.StringBuilder]::new()
  foreach ($child in $paragraph.ChildNodes) { if ($child.LocalName -ne 'pPr') { Convert-WordInline $child $content $namespaces $relationships } }
  $styleNode = $paragraph.SelectSingleNode('./w:pPr/w:pStyle/@w:val', $namespaces)
  $style = if ($styleNode) { $styleNode.Value } else { '' }
  $tag = switch ($style) {
    'Title' { 'h1' }
    'Heading1' { 'h2' }
    'Heading2' { 'h3' }
    'Heading3' { 'h4' }
    default { 'p' }
  }
  $contentText = $content.ToString()
  if (-not $contentText.Trim()) { return '' }
  if ($tag -eq 'p') {
    $numbered = $paragraph.SelectSingleNode('./w:pPr/w:numPr', $namespaces)
    if ($numbered) { return '<p class="manual-list">' + $contentText + '</p>' }
  }
  return '<' + $tag + '>' + $contentText + '</' + $tag + '>'
}

function Convert-WordTable($table, $namespaces, $relationships) {
  $builder = [System.Text.StringBuilder]::new('<div class="manual-table-wrap"><table><tbody>')
  foreach ($row in $table.SelectNodes('./w:tr', $namespaces)) {
    [void]$builder.Append('<tr>')
    foreach ($cell in $row.SelectNodes('./w:tc', $namespaces)) {
      [void]$builder.Append('<td>')
      foreach ($paragraph in $cell.SelectNodes('./w:p', $namespaces)) {
        [void]$builder.Append((Convert-WordParagraph $paragraph $namespaces $relationships))
      }
      [void]$builder.Append('</td>')
    }
    [void]$builder.Append('</tr>')
  }
  [void]$builder.Append('</tbody></table></div>')
  return $builder.ToString()
}

foreach ($manual in $manuals) {
  $docxPath = Join-Path $manualRoot $manual.File
  if (-not (Test-Path -LiteralPath $docxPath)) { throw "Missing manual source: $docxPath" }
  $archive = [System.IO.Compression.ZipFile]::OpenRead($docxPath)
  try {
    [xml]$document = Read-WordPart $archive 'word/document.xml'
    $namespaces = New-WordNamespaces $document
    [xml]$relationshipXml = Read-WordPart $archive 'word/_rels/document.xml.rels'
    $relationships = Get-RelationshipMap $relationshipXml

    if ($manual.Code -eq 'en') {
      foreach ($entry in $archive.Entries | Where-Object FullName -like 'word/media/*') {
        $destination = Join-Path $mediaRoot ([System.IO.Path]::GetFileName($entry.FullName))
        $sourceStream = $entry.Open()
        $targetStream = [System.IO.File]::Create($destination)
        try { $sourceStream.CopyTo($targetStream) } finally { $targetStream.Dispose(); $sourceStream.Dispose() }
      }
    }

    $body = $document.DocumentElement.SelectSingleNode('./w:body', $namespaces)
    $html = [System.Text.StringBuilder]::new()
    foreach ($block in $body.ChildNodes) {
      if ($block.LocalName -eq 'p') { [void]$html.Append((Convert-WordParagraph $block $namespaces $relationships)) }
      elseif ($block.LocalName -eq 'tbl') { [void]$html.Append((Convert-WordTable $block $namespaces $relationships)) }
    }

    $page = @"
<!doctype html>
<html lang="$($manual.Language)">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>BruClinic User Manual</title>
  <style>
    :root { color-scheme: light; font-family: Arial, "Segoe UI", sans-serif; color: #243247; background: #fff; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 1.25rem clamp(1rem, 4vw, 3rem); line-height: 1.55; }
    article { max-width: 920px; margin: 0 auto; }
    h1, h2, h3, h4 { color: #17375e; line-height: 1.25; margin: 1.5em 0 .55em; }
    h1 { margin-top: .3em; font-size: 1.7rem; text-align: center; }
    h2 { font-size: 1.35rem; border-bottom: 1px solid #d5deea; padding-bottom: .3rem; }
    h3 { font-size: 1.12rem; }
    h4 { font-size: 1rem; }
    p { margin: .55rem 0; }
    a { color: #1265a8; }
    img { display: block; max-width: 100%; height: auto; margin: 1rem auto; }
    .manual-list { position: relative; margin-left: 1.3rem; }
    .manual-list::before { content: "•"; position: absolute; left: -1rem; color: #1265a8; }
    .manual-table-wrap { max-width: 100%; overflow-x: auto; margin: 1rem 0; }
    table { border-collapse: collapse; width: 100%; font-size: .9rem; }
    td, th { border: 1px solid #c8d2df; padding: .4rem .55rem; vertical-align: top; }
    td p { margin: .1rem 0; }
    @media (max-width: 600px) { body { padding: .8rem; } table { font-size: .78rem; } }
  </style>
</head>
<body><article>$($html.ToString())</article></body>
</html>
"@
    $outputPath = Join-Path $manualRoot ($manual.Code + '.html')
    [System.IO.File]::WriteAllText($outputPath, $page, [System.Text.UTF8Encoding]::new($false))
    "Created $($manual.Code) manual preview"
  } finally { $archive.Dispose() }
}
