import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    Pressable,
    TextInput,
    ActivityIndicator,
    Image,
    Alert,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../App";
import { style } from "./clientsStyles";
import AsyncStorage from "@react-native-async-storage/async-storage";

import DashboardMenuIcon from "../../assets/adminDashboard/dashboardIcon.png";
import AgendaMenuIcon from "../../assets/adminDashboard/agendaIcon.png";
import ClientsMenuIcon from "../../assets/adminDashboard/clientsIcon.png";
import SettingsMenuIcon from "../../assets/adminDashboard/settingsIcon.png";

interface Client {
    id: number;
    name: string;
    phone: string;
    email: string;
    birthday: string | null;
    role: string;
}

interface LoggedUser {
    id?: number;
    name?: string;
    email?: string;
    role?: string;
}

const API_BASE_URL = "https://catsitterapidb-main.onrender.com";

export default function Clientes({
    navigation,
}: NativeStackScreenProps<RootStackParamList, "Clients">) {
    
    const [clients, setClients] = useState<Client[]>([]);
    const [search, setSearch] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<LoggedUser | null>(null);

    const filteredClients = clients.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase())
    );

    const loadLoggedUser = async (token?: string) => {
        try {
            const stored = await AsyncStorage.getItem("user");
            let userData: LoggedUser | null = null;

            if (stored) {
                userData = JSON.parse(stored);
                setUser(userData);
            }

            const tok = token || (await AsyncStorage.getItem("token"));
            if (!tok) return null;

            if (!userData || !userData.id) {
                const res = await fetch(`${API_BASE_URL}/me`, {
                    headers: { Authorization: `Bearer ${tok}` },
                });

                if (!res.ok) return null;

                userData = await res.json();
                await AsyncStorage.setItem("user", JSON.stringify(userData));
                setUser(userData);
            }

            return userData;

        } catch (err) {
            console.error("Erro ao carregar usuário logado:", err);
            return null;
        }
    };

    const fetchClients = async () => {
        try {
            setLoading(true);
            const token = await AsyncStorage.getItem("token");
            if (!token) {
                Alert.alert("Erro", "Token não encontrado. Faça login novamente.");
                setLoading(false);
                return;
            }

            await loadLoggedUser(token);

            const res = await fetch(`${API_BASE_URL}/users`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!res.ok) throw new Error("Erro ao buscar usuários.");

            const data: Client[] = await res.json();

            const nonAdminClients = data.filter(client => client.role.toLowerCase() !== "admin");

            setClients(nonAdminClients);

        } catch (err: any) {
            console.error(err);
            Alert.alert("Erro", err.message || "Falha ao carregar clientes.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        (async () => {
            const token = await AsyncStorage.getItem("token");
            await loadLoggedUser(token ?? undefined);
            await fetchClients();
        })();
    }, []);

    const isSameUser = (clientName?: string, loggedName?: string) => {
        if (!clientName || !loggedName) return false;
        return clientName.trim().toLowerCase() === loggedName.trim().toLowerCase();
    };

    return (
        <View style={style.mainDiv}>
            <View style={style.divClientsList}>
                <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                    
                    <View style={style.divHeader}>
                        <View style={style.divMainTitleFlex}>
                            <Text style={style.title}>Seus </Text>
                            <Text style={style.titleOrange}>Clientes</Text>
                        </View>

                        <View style={style.divSubTitle}>
                            <Text style={style.subTitleOrange}>Gerencie </Text>
                            <Text style={style.subTitle}>seus </Text>
                            <Text style={style.subTitleOrange}>clientes </Text>
                            <Text style={style.subTitle}>e </Text>
                            <Text style={style.subTitleOrange}>gatinhos </Text>
                            <Text style={style.subTitle}>cadastrados</Text>
                            <Text style={style.subTitleOrange}>.</Text>
                        </View>
                    </View>

                    <TextInput
                        style={[style.inputSearchClients, isFocused && style.inputFocused]}
                        placeholder="Buscar seus clientes..."
                        value={search}
                        onChangeText={setSearch}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                    />

                    {loading ? (
                        <ActivityIndicator size="large" color="#FF914D" style={{ marginTop: 40 }} />
                    ) : (
                        <>
                            {filteredClients.length === 0 ? (
                                <View style={{ marginTop: 40, alignItems: "center" }}>
                                    <Text style={{ fontSize: 16, fontWeight: "600" }}>
                                        Nenhum cliente encontrado.
                                    </Text>
                                </View>
                            ) : (
                                filteredClients.map((item) => (
                                    <View key={item.id.toString()} style={style.card}>
                                        <Text style={style.clientName}>
                                            {item.name}
                                            {isSameUser(item.name, user?.name) && (
                                                <Text style={{ color: "#ff5100", fontWeight: "600" }}> (Você)</Text>
                                            )}
                                        </Text>

                                        <Text style={style.contactText}>📞 {item.phone}</Text>
                                        <Text style={style.contactText}>📧 {item.email}</Text>
                                        <Text style={style.contactText}>
                                            🎂 {item.birthday ? new Date(item.birthday).toLocaleDateString("pt-BR") : "-"}
                                        </Text>

                                        <Text style={style.contactText}>
                                            🔑 Permissão: {item.role === "admin" ? "Administrador" : "Usuário"}
                                        </Text>
                                    </View>
                                ))
                            )}
                        </>
                    )}
                </ScrollView>
            </View>

            <View style={style.bottomMenu}>
                <Pressable onPress={() => navigation.navigate("Dashboard")} style={style.bottomMenuItem}>
                    <Image style={style.bottomMenuDashboardImage} source={DashboardMenuIcon} />
                    <Text style={style.textsBottomMenu}>Dashboard</Text>
                </Pressable>

                <Pressable onPress={() => navigation.navigate("Calendar")} style={style.bottomMenuItem}>
                    <Image style={style.bottomMenuImages} source={AgendaMenuIcon} />
                    <Text style={style.textsBottomMenu}>Agenda</Text>
                </Pressable>

                <Pressable onPress={() => navigation.navigate("Clients")} style={style.bottomMenuItem}>
                    <Image style={style.bottomMenuImages} source={ClientsMenuIcon} />
                    <Text style={style.textsBottomMenu}>Clientes</Text>
                </Pressable>

                <Pressable onPress={() => navigation.navigate("Configuracoes")} style={style.bottomMenuItem}>
                    <Image style={style.bottomMenuImages} source={SettingsMenuIcon} />
                    <Text style={style.textsBottomMenu}>Configurações</Text>
                </Pressable>
            </View>
        </View>
    );
}
