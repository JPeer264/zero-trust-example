{{/*
Common labels applied to every resource the chart creates.
*/}}
{{- define "demo.labels" -}}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version }}
{{- end -}}

{{/* Container securityContext for images with their own non-root USER set. */}}
{{- define "demo.podSecurityContext" -}}
runAsNonRoot: true
allowPrivilegeEscalation: false
capabilities:
  drop: ["ALL"]
seccompProfile:
  type: RuntimeDefault
{{- end -}}

{{/* Container securityContext forcing uid 65534 / nobody. */}}
{{- define "demo.podSecurityContextNobody" -}}
runAsNonRoot: true
runAsUser: 65534
allowPrivilegeEscalation: false
capabilities:
  drop: ["ALL"]
seccompProfile:
  type: RuntimeDefault
{{- end -}}
